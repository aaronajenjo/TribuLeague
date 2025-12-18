import type { DataProvider, ProjectDetails, ProviderProject } from './types';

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
                signal: AbortSignal.timeout(20000),
            });

            if (!response.ok) {
                if (response.status === 429) {
                    console.warn(`Rate limited by GitLab. Retrying... (Attempt ${attempt + 1})`);
                    await sleep(2000 * (attempt + 1));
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

async function getGitLabProjects(): Promise<ProviderProject[]> {
  const apiUrl = `${BASE_URL}/api/v4/projects?membership=true&simple=true`;
  const response = await fetchFromGitLab(apiUrl);
  if (!response) return [];
  const data = await response.json();
  
  if (!Array.isArray(data)) return [];

  return data.map(p => ({
    id: p.id.toString(),
    name: p.name,
    team: p.namespace.name || 'Default Team',
  }));
}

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


async function getGitLabProjectDetails(projectId: string): Promise<ProjectDetails> {
    const mergeRequestsListUrl = `${BASE_URL}/api/v4/projects/${projectId}/merge_requests?state=all&per_page=100&sort=desc`;
    
    const [mrStats, mergeRequestsListResponse, issuesStats] = await Promise.all([
        getMergeRequestStats(projectId),
        fetchFromGitLab(mergeRequestsListUrl),
        getProjectIssueStats(projectId),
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
    };
}

export const gitlabProvider: DataProvider = {
    getProjects: getGitLabProjects,
    getProjectDetails: getGitLabProjectDetails,
};
