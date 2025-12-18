import type { Project } from './types';

const BASE_URL = process.env.GITLAB_URL;
const PAT = process.env.GITLAB_PAT;

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function fetchFromGitLab(url: string, options: RequestInit = {}, retries = 2) {
    if (!BASE_URL || !PAT) {
        console.error("GitLab URL or PAT is not configured.");
        return null;
    }

    let attempt = 0;
    while(attempt <= retries) {
        try {
            const response = await fetch(url, {
                ...options,
                headers: {
                    ...options.headers,
                    'PRIVATE-TOKEN': PAT,
                },
                signal: AbortSignal.timeout(20000), // 20 second timeout
            });

            if (!response.ok) {
                if (response.status === 429) {
                    console.warn(`Rate limited by GitLab. Retrying... (Attempt ${attempt + 1})`);
                    await sleep(2000 * (attempt + 1)); // Exponential backoff
                    attempt++;
                    continue;
                }
                console.error(`Failed to fetch from GitLab. Status: ${response.status} URL: ${url}`);
                return null;
            }

            return response;

        } catch (error) {
            if (error instanceof DOMException && error.name === 'TimeoutError') {
                console.error(`The request to GitLab timed out: ${url}. This could be a network or firewall issue.`);
            } else if (error instanceof Error) {
                console.error(`A network error occurred: ${error.message}`);
            }

            if (attempt < retries) {
                console.warn(`Retrying request... (Attempt ${attempt + 1})`);
                await sleep(1000 * (attempt + 1));
            }
            attempt++;
        }
    }
    console.error(`Request failed after ${retries} retries: ${url}`);
    return null;
}


export async function getGitLabProjects(): Promise<any[]> {
  const apiUrl = `${BASE_URL}/api/v4/projects?membership=true&simple=true`;
  const response = await fetchFromGitLab(apiUrl);
  if (!response) return [];
  const data = await response.json();
  return data || [];
}

type ProjectDetails = {
    tasksOpened: number;
    tasksClosed: number;
    monthlyTasksOpened: number;
    monthlyTasksClosed: number;
    mergeRequestCount: number;
    monthlyMergeRequests: number;
    topContributor: { name: string; avatarUrl: string } | null;
    weeklyCommits: { date: string; count: number }[];
};


async function getProjectIssueStats(projectId: string): Promise<{ opened: number; closed: number, monthlyOpened: number, monthlyClosed: number }> {
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
    const oneMonthAgoStr = oneMonthAgo.toISOString();

    const statsUrl = `${BASE_URL}/api/v4/projects/${projectId}/issues_statistics`;
    const monthlyClosedUrl = `${BASE_URL}/api/v4/projects/${projectId}/issues?state=closed&updated_after=${oneMonthAgoStr}&per_page=1`;
    const monthlyOpenedUrl = `${BASE_URL}/api/v4/projects/${projectId}/issues?state=opened&created_after=${oneMonthAgoStr}&per_page=1`;

    const [statsResponse, monthlyClosedResponse, monthlyOpenedResponse] = await Promise.all([
        fetchFromGitLab(statsUrl),
        fetchFromGitLab(monthlyClosedUrl, { method: 'HEAD' }),
        fetchFromGitLab(monthlyOpenedUrl, { method: 'HEAD' }),
    ]);
    
    let opened = 0;
    let closed = 0;
    if (statsResponse) {
        const stats = await statsResponse.json();
        opened = stats.statistics?.counts?.opened || 0;
        closed = stats.statistics?.counts?.closed || 0;
    }

    let monthlyClosed = 0;
    if (monthlyClosedResponse) {
        monthlyClosed = parseInt(monthlyClosedResponse.headers.get('x-total') || '0', 10);
    }

    let monthlyOpened = 0;
    if (monthlyOpenedResponse) {
        monthlyOpened = parseInt(monthlyOpenedResponse.headers.get('x-total') || '0', 10);
    }
    
    return { opened, closed, monthlyOpened, monthlyClosed };
}

async function getCommitsForLastFourWeeks(projectId: string): Promise<{ date: string; count: number }[]> {
    const today = new Date();
    const fourWeeksAgo = new Date(today);
    fourWeeksAgo.setDate(today.getDate() - 28);
    const since = fourWeeksAgo.toISOString();

    const projectResponse = await fetchFromGitLab(`${BASE_URL}/api/v4/projects/${projectId}`);
    if (!projectResponse) return [];
    const project = await projectResponse.json();
    const defaultBranch = project.default_branch;
    if (!defaultBranch) return [];

    let allCommits: any[] = [];
    let page = 1;
    let url = `${BASE_URL}/api/v4/projects/${projectId}/repository/commits?ref_name=${defaultBranch}&since=${since}&per_page=100&page=${page}`;

    while (url) {
        const response = await fetchFromGitLab(url);
        if (!response) break;
        
        const commits = await response.json();
        if (!Array.isArray(commits) || commits.length === 0) break;

        allCommits = allCommits.concat(commits);

        const nextPage = response.headers.get('x-next-page');
        url = nextPage ? `${BASE_URL}/api/v4/projects/${projectId}/repository/commits?ref_name=${defaultBranch}&since=${since}&per_page=100&page=${nextPage}` : '';
    }

    const weeklyCommits: Record<string, number> = {};
    for (let i = 0; i < 4; i++) {
        const weekEnd = new Date(today);
        weekEnd.setDate(today.getDate() - (i * 7));
        const weekKey = weekEnd.toISOString().split('T')[0];
        weeklyCommits[weekKey] = 0;
    }

    for (const commit of allCommits) {
        const commitDate = new Date(commit.committed_date);
        for (const weekEndDateStr in weeklyCommits) {
            const weekEndDate = new Date(weekEndDateStr);
            const weekStartDate = new Date(weekEndDate);
            weekStartDate.setDate(weekEndDate.getDate() - 6);
            if (commitDate >= weekStartDate && commitDate <= weekEndDate) {
                weeklyCommits[weekEndDateStr]++;
                break;
            }
        }
    }

    return Object.entries(weeklyCommits)
        .map(([date, count]) => ({ date, count }))
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

async function getMergeRequestStats(projectId: string): Promise<{ total: number; monthly: number }> {
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
    const oneMonthAgoStr = oneMonthAgo.toISOString();

    const totalUrl = `${BASE_URL}/api/v4/projects/${projectId}/merge_requests?state=all&per_page=1`;
    const monthlyUrl = `${BASE_URL}/api/v4/projects/${projectId}/merge_requests?state=all&created_after=${oneMonthAgoStr}&per_page=1`;

    const [totalResponse, monthlyResponse] = await Promise.all([
        fetchFromGitLab(totalUrl, { method: 'HEAD' }),
        fetchFromGitLab(monthlyUrl, { method: 'HEAD' }),
    ]);

    let total = 0;
    if (totalResponse) {
        total = parseInt(totalResponse.headers.get('x-total') || '0', 10);
    }
    
    let monthly = 0;
    if (monthlyResponse) {
        monthly = parseInt(monthlyResponse.headers.get('x-total') || '0', 10);
    }

    return { total, monthly };
}


export async function getProjectDetails(projectId: string): Promise<ProjectDetails> {
    const mergeRequestsListUrl = `${BASE_URL}/api/v4/projects/${projectId}/merge_requests?state=all&per_page=100&sort=desc`;
    
    const [mrStats, mergeRequestsListResponse, issuesStats, weeklyCommits] = await Promise.all([
        getMergeRequestStats(projectId),
        fetchFromGitLab(mergeRequestsListUrl),
        getProjectIssueStats(projectId),
        getCommitsForLastFourWeeks(projectId),
    ]);
    
    let topContributor: { name: string, avatarUrl: string } | null = null;
    if (mergeRequestsListResponse) {
        const mrs = await mergeRequestsListResponse.json();
        if (Array.isArray(mrs) && mrs.length > 0) {
            const authors: Record<string, { count: number; avatarUrl: string }> = {};
            mrs.forEach((mr: any) => {
                if (mr.author) {
                    const author = mr.author.username;
                    if (!authors[author]) {
                        authors[author] = { count: 0, avatarUrl: mr.author.avatar_url };
                    }
                    authors[author].count++;
                }
            });

            const sortedAuthors = Object.entries(authors).sort((a, b) => b[1].count - a[1].count);
            if (sortedAuthors.length > 0) {
                const top = sortedAuthors[0];
                topContributor = {
                    name: top[0],
                    avatarUrl: top[1].avatarUrl,
                };
            }
        }
    }

    return { 
        tasksOpened: issuesStats.opened,
        tasksClosed: issuesStats.closed,
        monthlyTasksOpened: issuesStats.monthlyOpened,
        monthlyTasksClosed: issuesStats.monthlyClosed,
        mergeRequestCount: mrStats.total,
        monthlyMergeRequests: mrStats.monthly,
        topContributor, 
        weeklyCommits,
    };
}
