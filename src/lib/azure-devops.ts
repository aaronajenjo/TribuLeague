import type { Project } from './types';

const ORG_URL = process.env.AZURE_DEVOPS_ORG_URL;
const PAT = process.env.AZURE_DEVOPS_PAT;

export async function getAzureDevOpsProjects(): Promise<any[]> {
  if (!ORG_URL || !PAT) {
    console.warn("Azure DevOps environment variables not set. Skipping API call.");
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
      // Don't throw an error, just log it and return empty.
      // This allows the app to fall back to mock data gracefully.
      const errorText = await response.text();
      console.error(`Failed to fetch projects from Azure DevOps: ${response.status} ${response.statusText} - ${errorText}`);
      return [];
    }

    const data = await response.json();
    return data.value || [];

  } catch (error) {
    // Gracefully handle network errors
    if (error instanceof Error) {
        if (error.name === 'AbortError') {
            console.error('The request to Azure DevOps timed out. This could be a network or firewall issue. Falling back to mock data.');
        } else {
            console.error('A network error occurred. Please check your connection and VPN settings. Falling back to mock data.');
        }
    } else {
        console.error('An unknown error occurred while fetching from Azure DevOps:', error)
    }
    return [];
  }
}
