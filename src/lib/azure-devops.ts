import type { Project } from './types';

const ORG_URL = process.env.AZURE_DEVOPS_ORG_URL;
const PAT = process.env.AZURE_DEVOPS_PAT;

export async function getAzureDevOpsProjects(): Promise<any[]> {
  if (!ORG_URL || !PAT) {
    console.warn("Azure DevOps environment variables not set. Skipping API call.");
    return [];
  }

  // The URL provided looks like it includes the project collection and project.
  // We need to construct the correct API endpoint.
  // Example: https://dev.azure.com/{organization}/_apis/projects?api-version=7.0
  // From the user's URL, we'll construct a base URL. This might need adjustment.
  const baseUrl = ORG_URL.substring(0, ORG_URL.indexOf('/_'));
  const apiUrl = `${baseUrl}/_apis/projects?api-version=7.0`;

  try {
    const response = await fetch(apiUrl, {
      headers: {
        'Authorization': `Basic ${btoa(`:${PAT}`)}`,
        'Content-Type': 'application/json',
      },
      // Adding a timeout for the request
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch projects: ${response.status} ${response.statusText} - ${errorText}`);
    }

    const data = await response.json();
    
    // The data from Azure DevOps will need to be mapped to the `Project` type.
    // This is a placeholder for that mapping.
    console.log("Fetched data from Azure DevOps:", data.value);
    
    return data.value || [];

  } catch (error) {
    console.error('Error fetching from Azure DevOps API:', error);
    // Depending on the error, you might want to handle it differently.
    // For network errors, it's often because of VPN/firewall issues with on-premise servers.
    if (error instanceof Error && error.name === 'AbortError') {
        console.error('The request to Azure DevOps timed out. This could be a network or firewall issue.');
    } else if (error instanceof Error) {
        console.error('A network error occurred. Please check your connection and VPN settings.');
    }
    return [];
  }
}
