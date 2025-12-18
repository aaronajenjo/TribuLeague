import type { Project } from './types';
import { gitlabProvider } from './data-providers/gitlab';
import { azureDevopsProvider } from './data-providers/azure-devops';
import type { DataProvider, ProviderProject } from './data-providers/types';

const configuredProjects: Project[] = [
    {
    id: 'ordering-cockpit',
    name: 'Ordering Cockpit',
    team: 'ORC Team',
    avatarId: 'project-aurora',
    rank: 1,
    healthScore: 85,
    monthlyScore: 120,
    metrics: {
      tasksOpened: 10,
      tasksClosed: 150,
      monthlyTasksOpened: 5,
      monthlyTasksClosed: 20,
      mergeRequestCount: 30,
      monthlyMergeRequests: 10,
      topContributor: {
        name: 'j.doe',
        avatarUrl: 'https://picsum.photos/seed/user1/40/40'
      }
    },
  },
];

function getProvider(): DataProvider {
    const provider = process.env.DATA_SOURCE_PROVIDER;
    switch (provider) {
        case 'azure_devops':
            return azureDevopsProvider;
        case 'gitlab':
        default:
            return gitlabProvider;
    }
}

const calculateHealthScore = (
  tasksClosed: number, 
  tasksOpened: number, 
  mergeRequestCount: number,
): number => {
    const closedTasksWeight = 0.5;
    const openTasksWeight = -0.3;
    const mrWeight = 0.2;

    const closedTasksScore = Math.log1p(tasksClosed) * closedTasksWeight;
    const openTasksScore = Math.log1p(tasksOpened) * openTasksWeight;
    const mrScore = Math.log1p(mergeRequestCount) * mrWeight;
    
    const rawScore = 50 + (closedTasksScore + openTasksScore + mrScore) * 10;
    
    return Math.max(0, Math.min(100, Math.round(rawScore)));
};

const calculateMonthlyScore = (
    monthlyMergeRequests: number,
    monthlyClosedIssues: number
): number => {
    const mrScore = monthlyMergeRequests * 5;
    const issuesScore = monthlyClosedIssues * 10;
    return mrScore + issuesScore;
};

async function transformProviderProjectToProject(providerProject: ProviderProject): Promise<Project> {
    const provider = getProvider();
    const details = await provider.getProjectDetails(providerProject.id);
    
    const currentHealthScore = calculateHealthScore(
        details.tasksClosed, 
        details.tasksOpened, 
        details.mergeRequestCount
    );

    const monthlyScore = calculateMonthlyScore(
        details.monthlyMergeRequests,
        details.monthlyTasksClosed
    );
    
    return {
        id: providerProject.id.toString(),
        name: providerProject.name,
        team: providerProject.team,
        avatarId: 'project-aurora', // Default avatar for now
        rank: 0, // Rank will be calculated later
        healthScore: currentHealthScore,
        monthlyScore: monthlyScore,
        metrics: {
            tasksOpened: details.tasksOpened,
            tasksClosed: details.tasksClosed,
            monthlyTasksOpened: details.monthlyTasksOpened,
            monthlyTasksClosed: details.monthlyTasksClosed,
            mergeRequestCount: details.mergeRequestCount,
            monthlyMergeRequests: details.monthlyMergeRequests,
            topContributor: details.topContributor,
        },
    };
}

export async function getProjects(): Promise<Project[]> {
  const provider = getProvider();
  try {
    const providerProjects = await provider.getProjects();

    if (providerProjects && providerProjects.length > 0) {
        let projects = await Promise.all(
          providerProjects
            .filter(p => p.name) // Basic filter for valid projects
            .map(transformProviderProjectToProject)
        );
        
        projects.sort((a, b) => b.healthScore - a.healthScore);
        
        projects = projects.map((project, index) => ({
            ...project,
            rank: index + 1
        }));

        return projects;
    }
  } catch (error) {
    console.error(`Failed to fetch projects from ${process.env.DATA_SOURCE_PROVIDER}, falling back to configured projects.`, error);
  }

  // Fallback to static data
  return Promise.resolve(configuredProjects.map((p, index) => ({ ...p, rank: index + 1 })));
}

export function getProjectById(id: string): Project | undefined {
  // This function would need to be adapted if details are fetched dynamically
  // For now, it only works with the static fallback data.
  return configuredProjects.find(p => p.id === id);
}
