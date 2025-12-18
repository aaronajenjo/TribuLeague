import type { Project } from './types';

const BASE_URL = process.env.GITLAB_URL;
const PAT = process.env.GITLAB_PAT;

async function fetchFromGitLab(url: string) {
    if (!BASE_URL || !PAT) {
        throw new Error("GitLab URL or PAT is not configured.");
    }

    try {
        const response = await fetch(url, {
            headers: {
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

export async function getProjectDetails(projectId: string): Promise<{commitCount: number; mergeRequestCount: number; topContributor: { name: string; avatarUrl: string } | null}> {
    const commitsUrl = `${BASE_URL}/api/v4/projects/${projectId}/repository/commits?per_page=1`;
    const mergeRequestsUrl = `${BASE_URL}/api/v4/projects/${projectId}/merge_requests?state=all&per_page=100`;

    const [commitsResponse, mergeRequestsResponse] = await Promise.all([
        fetchFromGitLab(commitsUrl),
        fetchFromGitLab(mergeRequestsUrl)
    ]);

    let commitCount = 0;
    if (commitsResponse) {
        commitCount = parseInt(commitsResponse.headers.get('x-total') || '0', 10);
    }
    
    let mergeRequestCount = 0;
    let topContributor: { name: string, avatarUrl: string } | null = null;
    if (mergeRequestsResponse) {
        const mrs = await mergeRequestsResponse.json();
        mergeRequestCount = mrs.length; // Note: limited by per_page=100

        if (mrs.length > 0) {
            const authors: Record<string, { count: number; avatarUrl: string }> = {};
            mrs.forEach((mr: any) => {
                const author = mr.author.username;
                if (!authors[author]) {
                    authors[author] = { count: 0, avatarUrl: mr.author.avatar_url };
                }
                authors[author].count++;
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

    return { commitCount, mergeRequestCount, topContributor };
}
