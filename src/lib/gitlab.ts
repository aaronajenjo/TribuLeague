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
    commitCount: number;
    mergeRequestCount: number;
    topContributor: { name: string; avatarUrl: string } | null;
    weeklyCommits: { date: string; count: number }[];
};


async function getCommitCountForPeriod(projectId: string, since: string, until: string): Promise<number> {
    const url = `${BASE_URL}/api/v4/projects/${projectId}/repository/commits?since=${since}&until=${until}&per_page=1`;
    const response = await fetchFromGitLab(url); // Use GET by default
    if (!response) return 0;
    return parseInt(response.headers.get('x-total') || '0', 10);
}


export async function getProjectDetails(projectId: string): Promise<ProjectDetails> {
    const projectUrl = `${BASE_URL}/api/v4/projects/${projectId}`;
    const mergeRequestsUrl = `${BASE_URL}/api/v4/projects/${projectId}/merge_requests?state=all&per_page=1`;
    const mergeRequestsListUrl = `${BASE_URL}/api/v4/projects/${projectId}/merge_requests?state=all&per_page=100&sort=desc`;
    
    // First, fetch the project details to get the default branch
    const projectResponse = await fetchFromGitLab(projectUrl);
    const projectData = projectResponse ? await projectResponse.json() : null;
    const defaultBranch = projectData?.default_branch;

    // If there's no default branch, we can't reliably get commits.
    if (!defaultBranch) {
        return {
            commitCount: 0,
            mergeRequestCount: 0,
            topContributor: null,
            weeklyCommits: [],
        };
    }

    const commitsUrl = `${BASE_URL}/api/v4/projects/${projectId}/repository/commits?ref_name=${defaultBranch}&per_page=1`;

    const [commitsResponse, mergeRequestsResponse, mergeRequestsListResponse] = await Promise.all([
        fetchFromGitLab(commitsUrl, { method: 'HEAD' }),
        fetchFromGitLab(mergeRequestsUrl, { method: 'HEAD' }),
        fetchFromGitLab(mergeRequestsListUrl)
    ]);

    let commitCount = 0;
    if (commitsResponse) {
        commitCount = parseInt(commitsResponse.headers.get('x-total') || '0', 10);
    }
    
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

    const weeklyCommits: { date: string; count: number }[] = [];
    const today = new Date();
    for (let i = 3; i >= 0; i--) {
        const weekEnd = new Date(today);
        weekEnd.setDate(today.getDate() - (i * 7));
        const weekStart = new Date(weekEnd);
        weekStart.setDate(weekEnd.getDate() - 6);

        const until = weekEnd.toISOString();
        const since = weekStart.toISOString();

        const count = await getCommitCountForPeriod(projectId, since, until);
        weeklyCommits.push({ date: weekEnd.toISOString().split('T')[0], count });
    }


    return { commitCount, mergeRequestCount, topContributor, weeklyCommits };
}