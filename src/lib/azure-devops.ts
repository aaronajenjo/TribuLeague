import type { Project } from './types';

const ORG_URL = process.env.AZURE_DEVOPS_ORG_URL;
const PAT = process.env.AZURE_DEVOPS_PAT;

export async function getAzureDevOpsProjects(): Promise<any[]> {
  if (!ORG_URL || !PAT) {
    // console.warn("Azure DevOps environment variables not set. Skipping API call.");
    return [];
  }
  
  const apiUrl = `${ORG_URL}/_apis/projects?api-version=7.0`;

  try {
    const response = await fetch(apiUrl, {
      headers: {
        'Authorization': `Basic ${btoa(`:${PAT}`)}`,
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(10000), // 10 second timeout
    });

    if (!response.ok) {
      // Failed to fetch, returning empty to allow fallback
      return [];
    }

    const data = await response.json();
    return data.value || [];

  } catch (error) {
    // Network or other errors, returning empty to allow fallback.
    return [];
  }
}
