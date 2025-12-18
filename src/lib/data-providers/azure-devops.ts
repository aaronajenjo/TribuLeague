import type { DataProvider, ProjectDetails, ProviderProject } from './types';

const BASE_URL = process.env.AZURE_DEVOPS_URL; // e.g., 'https://dev.azure.com/{organization}'
const PAT = process.env.AZURE_DEVOPS_PAT;

// Helper function to handle Azure DevOps API requests
async function fetchFromAzureDevOps(url: string, options: RequestInit = {}) {
  if (!BASE_URL || !PAT) {
    console.error("Azure DevOps URL or PAT is not configured.");
    return null;
  }
  
  const patBase64 = Buffer.from(`:${PAT}`).toString('base64');
  
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        'Authorization': `Basic ${patBase64}`,
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(20000),
    });

    if (!response.ok) {
      console.error(`Failed to fetch from Azure DevOps. Status: ${response.status} URL: ${url}`);
      return null;
    }
    return response.json();
  } catch (error) {
    if (error instanceof Error) {
        console.error(`A network error occurred while fetching from Azure DevOps: ${error.message}`);
    }
    return null;
  }
}

// --- STUBBED FUNCTIONS FOR AZURE DEVOPS ---
// You need to implement the logic for these functions.

async function getAzureDevOpsProjects(): Promise<ProviderProject[]> {
    console.warn("getAzureDevOpsProjects is not implemented.");
    // Example endpoint: `${BASE_URL}/_apis/projects?api-version=7.1-preview.4`
    // You will need to fetch the projects and map them to the ProviderProject interface.
    return [];
}

async function getAzureDevOpsProjectDetails(projectId: string): Promise<ProjectDetails> {
    console.warn("getAzureDevOpsProjectDetails is not implemented for project:", projectId);
    
    // This function needs to be implemented to fetch:
    // - Work items (to calculate tasksOpened, tasksClosed, etc.)
    //   - Use Work Item Tracking (WIT) queries.
    // - Pull Requests (to calculate mergeRequestCount, topContributor, etc.)
    
    return {
        tasksOpened: 0,
        tasksClosed: 0,
        monthlyTasksOpened: 0,
        monthlyTasksClosed: 0,
        mergeRequestCount: 0,
        monthlyMergeRequests: 0,
        topContributor: null,
    };
}


export const azureDevopsProvider: DataProvider = {
    getProjects: getAzureDevOpsProjects,
    getProjectDetails: getAzureDevOpsProjectDetails,
};
