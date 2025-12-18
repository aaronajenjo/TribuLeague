import type { Project } from './types';

const BASE_URL = process.env.GITLAB_URL;
const PAT = process.env.GITLAB_PAT;

export async function getGitLabProjects(): Promise<any[]> {
  if (!BASE_URL || !PAT) {
    return [];
  }
  
  const apiUrl = `${BASE_URL}/api/v4/projects?membership=true&simple=true`;

  try {
    const response = await fetch(apiUrl, {
      headers: {
        'PRIVATE-TOKEN': PAT,
      },
      signal: AbortSignal.timeout(10000), // 10 second timeout
    });

    if (!response.ok) {
      console.error(`Failed to fetch from GitLab. Status: ${response.status}`);
      return [];
    }

    const data = await response.json();
    return data || [];

  } catch (error) {
    if (error instanceof DOMException && error.name === 'TimeoutError') {
        console.error('The request to GitLab timed out. This could be a network or firewall issue.');
    } else if (error instanceof Error) {
        console.error(`A network error occurred: ${error.message}`);
    }
    return [];
  }
}
