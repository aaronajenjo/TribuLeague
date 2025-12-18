import type { Project } from './types';

const BASE_URL = process.env.GITLAB_URL;
const PAT = process.env.GITLAB_PAT;

async function fetchFromGitLab(url: string, options: RequestInit = {}) {
    if (!BASE_URL || !PAT) {
        console.error("GitLab URL or PAT is not configured.");
        return null;
    }

    try {
        const response = await fetch(url, {
            ...options,
            headers: {
                ...options.headers,
                'PRIVATE-TOKEN': PAT,
            },
            signal: AbortSignal.timeout(20000), // 20 second timeout for potentially long requests
        });

        if (!response.ok) {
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
        return null;
    }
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
    mergeRequestCount: number;
    topContributor: { name: string; avatarUrl: string } | null;
    weeklyCommits: { date: string; count: number }[];
    codeCoverage: number | null;
};


async function getProjectIssueStats(projectId: string): Promise<{ opened: number; closed: number }> {
    const url = `${BASE_URL}/api/v4/projects/${projectId}/issues_statistics`;
    const response = await fetchFromGitLab(url);
    if (!response) return { opened: 0, closed: 0 };
    const stats = await response.json();
    return {
        opened: stats.statistics?.counts?.opened || 0,
        closed: stats.statistics?.counts?.closed || 0,
    };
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

async function getProjectCodeCoverage(projectId: string): Promise<number | null> {
    const projectResponse = await fetchFromGitLab(`${BASE_URL}/api/v4/projects/${projectId}`);
    if (!projectResponse) return null;
    const project = await projectResponse.json();
    const defaultBranch = project.default_branch;
    if (!defaultBranch) return null;

    const pipelinesUrl = `${BASE_URL}/api/v4/projects/${projectId}/pipelines?ref=${defaultBranch}&status=success&order_by=updated_at&sort=desc&per_page=1`;
    const pipelinesResponse = await fetchFromGitLab(pipelinesUrl);
    if (!pipelinesResponse) return null;
    
    const pipelines = await pipelinesResponse.json();
    if (!Array.isArray(pipelines) || pipelines.length === 0) {
        return null;
    }

    const latestPipeline = pipelines[0];
    if (latestPipeline.coverage) {
        return parseFloat(latestPipeline.coverage);
    }
    
    // If coverage is not in the pipeline, check the jobs
    const jobsUrl = `${BASE_URL}/api/v4/projects/${projectId}/pipelines/${latestPipeline.id}/jobs`;
    const jobsResponse = await fetchFromGitLab(jobsUrl);
    if (!jobsResponse) return null;

    const jobs = await jobsResponse.json();
    if (Array.isArray(jobs)) {
        // Find a job that might have coverage, e.g., a 'test' or 'coverage' job
        const testJob = jobs.find(job => job.name.includes('test') || job.name.includes('coverage'));
        if (testJob && testJob.coverage) {
            return parseFloat(testJob.coverage);
        }
    }
    
    return null;
}


export async function getProjectDetails(projectId: string): Promise<ProjectDetails> {
    const mergeRequestsUrl = `${BASE_URL}/api/v4/projects/${projectId}/merge_requests?state=all&per_page=1`;
    const mergeRequestsListUrl = `${BASE_URL}/api/v4/projects/${projectId}/merge_requests?state=all&per_page=100&sort=desc`;
    
    const [mergeRequestsResponse, mergeRequestsListResponse, issuesStats, weeklyCommits, codeCoverage] = await Promise.all([
        fetchFromGitLab(mergeRequestsUrl, { method: 'HEAD' }),
        fetchFromGitLab(mergeRequestsListUrl),
        getProjectIssueStats(projectId),
        getCommitsForLastFourWeeks(projectId),
        getProjectCodeCoverage(projectId),
    ]);
    
    let mergeRequestCount = 0;
    if (mergeRequestsResponse) {
        mergeRequestCount = parseInt(mergeRequestsResponse.headers.get('x-total') || '0', 10);
    }
    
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
        mergeRequestCount, 
        topContributor, 
        weeklyCommits,
        codeCoverage,
    };
}
