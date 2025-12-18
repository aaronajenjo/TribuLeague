import type { Project, Badge, BadgeId } from './types';
import { getAzureDevOpsProjects } from './azure-devops';


const badges: Record<BadgeId, Omit<Badge, 'id'>> = {
  stable: {
    id: 'stable',
    name: 'Stable Project',
    description: 'This project has zero critical bugs.',
    color: 'text-accent',
  },
  topPerformer: {
    id: 'top-performer',
    name: 'Top Performer',
    description: 'This project is in the top 3 of the leaderboard.',
    color: 'text-chart-4',
  },
  hotStreak: {
    id: 'hot-streak',
    name: 'Hot Streak',
    description: 'Health score has improved for 3 consecutive periods.',
    color: 'text-chart-1',
  },
  bugSlayer: {
    id: 'bug-slayer',
    name: 'Bug Slayer',
    description: 'This project has a very low bug count.',
    color: 'text-destructive',
  }
};

const configuredProjects: Project[] = [
    {
    id: 'ordering-cockpit',
    name: 'Ordering Cockpit',
    team: 'ORC Team',
    avatarId: 'project-aurora', // Using existing avatar for now
    rank: 1,
    healthScore: 85,
    metrics: {
      bugCount: 20,
      prAcceptanceRate: 0.91,
      buildSuccessRate: 0.95,
      criticalBugs: 2,
    },
    historicalData: [
      { date: '2024-06-01', healthScore: 82 },
      { date: '2024-06-08', healthScore: 83 },
      { date: '2024-06-15', healthScore: 83 },
      { date: '2024-06-22', healthScore: 85 },
    ],
    badges: [],
  },
];

function transformAzureProjectToProject(azureProject: any): Project {
    // This is a placeholder transformation.
    // You will need to adjust this based on the actual data from your Azure DevOps API.
    const bugCount = Math.floor(Math.random() * 50);
    const criticalBugs = Math.floor(bugCount * 0.1);
    const prAcceptanceRate = 0.8 + Math.random() * 0.2;
    const buildSuccessRate = 0.9 + Math.random() * 0.1;

    const healthScore = Math.round(
        (1 - (bugCount / 100)) * 50 +
        (prAcceptanceRate) * 25 +
        (buildSuccessRate) * 25
    );

    return {
        id: azureProject.id,
        name: azureProject.name,
        team: 'Default Team', // This should be mapped from your Azure DevOps data
        avatarId: 'project-aurora', // Default avatar
        rank: 0, // Rank will be calculated later
        healthScore: healthScore,
        metrics: {
            bugCount: bugCount,
            prAcceptanceRate: prAcceptanceRate,
            buildSuccessRate: buildSuccessRate,
            criticalBugs: criticalBugs,
        },
        historicalData: [ // Placeholder historical data
            { date: '2024-06-01', healthScore: healthScore - 3 },
            { date: '2024-06-08', healthScore: healthScore - 1 },
            { date: '2024-06-15', healthScore: healthScore + 1 },
            { date: '2024-06-22', healthScore: healthScore },
        ],
        badges: [], // Badges can be calculated based on metrics
    };
}


export async function getProjects(): Promise<Project[]> {
    const azureProjects = await getAzureDevOpsProjects();

    if (azureProjects && azureProjects.length > 0) {
        let projects = azureProjects.map(transformAzureProjectToProject);
        
        // Sort by health score to determine rank
        projects.sort((a, b) => b.healthScore - a.healthScore);
        
        projects = projects.map((project, index) => ({
            ...project,
            rank: index + 1
        }));

        return projects;
    }

    // Fallback to mock data if API fails or returns no projects
    return Promise.resolve(configuredProjects);
}

export function getProjectById(id: string): Project | undefined {
  // This might need to be adjusted to fetch a single project from the API
  return configuredProjects.find(p => p.id === id);
}

export function getBadges(): Badge[] {
  return Object.values(badges);
}
