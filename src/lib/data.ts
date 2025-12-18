import type { Project, Badge, BadgeId } from './types';
import { getAzureDevOpsProjects } from './azure-devops';


const badges: Record<BadgeId, Omit<Badge, 'icon'>> = {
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

const mockProjects: Project[] = [
  {
    id: 'project-aurora',
    name: 'Project Aurora',
    team: 'Core Services',
    avatarId: 'project-aurora',
    rank: 1,
    previousRank: 2,
    healthScore: 95,
    metrics: {
      bugCount: 5,
      prAcceptanceRate: 0.98,
      buildSuccessRate: 0.99,
      criticalBugs: 0,
    },
    historicalData: [
      { date: '2024-06-01', healthScore: 88 },
      { date: '2024-06-08', healthScore: 90 },
      { date: '2024-06-15', healthScore: 92 },
      { date: '2024-06-22', healthScore: 95 },
    ],
    badges: [badges.stable, badges.topPerformer, badges.hotStreak],
  },
  {
    id: 'project-nova',
    name: 'Project Nova',
    team: 'Frontend Platform',
    avatarId: 'project-nova',
    rank: 2,
    previousRank: 1,
    healthScore: 92,
    metrics: {
      bugCount: 8,
      prAcceptanceRate: 0.95,
      buildSuccessRate: 1.0,
      criticalBugs: 0,
    },
    historicalData: [
      { date: '2024-06-01', healthScore: 94 },
      { date: '2024-06-08', healthScore: 93 },
      { date: '2024-06-15', healthScore: 93 },
      { date: '2024-06-22', healthScore: 92 },
    ],
    badges: [badges.stable, badges.topPerformer],
  },
  {
    id: 'project-sentinel',
    name: 'Project Sentinel',
    team: 'API Gateway',
    avatarId: 'project-sentinel',
    rank: 3,
    healthScore: 88,
    metrics: {
      bugCount: 15,
      prAcceptanceRate: 0.92,
      buildSuccessRate: 0.97,
      criticalBugs: 1,
    },
    historicalData: [
      { date: '2024-06-01', healthScore: 85 },
      { date: '2024-06-08', healthScore: 86 },
      { date: '2024-06-15', healthScore: 87 },
      { date: '2024-06-22', healthScore: 88 },
    ],
    badges: [badges.topPerformer, badges.hotStreak],
  },
  {
    id: 'project-orion',
    name: 'Project Orion',
    team: 'Data Engineering',
    avatarId: 'project-orion',
    rank: 4,
    healthScore: 76,
    metrics: {
      bugCount: 42,
      prAcceptanceRate: 0.85,
      buildSuccessRate: 0.91,
      criticalBugs: 5,
    },
    historicalData: [
      { date: '2024-06-01', healthScore: 75 },
      { date: '2024-06-08', healthScore: 78 },
      { date: '2024-06-15', healthScore: 75 },
      { date: '2024-06-22', healthScore: 76 },
    ],
    badges: [],
  },
  {
    id: 'project-cygnus',
    name: 'Project Cygnus',
    team: 'Mobile App',
    avatarId: 'project-cygnus',
    rank: 5,
    previousRank: 5,
    healthScore: 82,
    metrics: {
      bugCount: 12,
      prAcceptanceRate: 0.9,
      buildSuccessRate: 0.95,
      criticalBugs: 2,
    },
    historicalData: [
      { date: '2024-06-01', healthScore: 80 },
      { date: '2024-06-08', healthScore: 81 },
      { date: '2024-06-15', healthScore: 82 },
      { date: '2024-06-22', healthScore: 82 },
    ],
    badges: [badges.bugSlayer],
  },
  {
    id: 'project-phoenix',
    name: 'Project Phoenix',
    team: 'Infrastructure',
    avatarId: 'project-phoenix',
    rank: 6,
    previousRank: 4,
    healthScore: 65,
    metrics: {
      bugCount: 75,
      prAcceptanceRate: 0.7,
      buildSuccessRate: 0.82,
      criticalBugs: 12,
    },
    historicalData: [
      { date: '2024-06-01', healthScore: 78 },
      { date: '2024-06-08', healthScore: 72 },
      { date: '2024-06-15', healthScore: 68 },
      { date: '2024-06-22', healthScore: 65 },
    ],
    badges: [],
  },
];

export async function getProjects(): Promise<Project[]> {
    const azureProjects = await getAzureDevOpsProjects();

    // If we have real data, we would map it to our Project type here.
    // For now, if the API call fails or returns no projects, we fall back to mock data.
    if (!azureProjects || azureProjects.length === 0) {
      console.log("No projects returned from Azure DevOps API, using mock data.");
      return mockProjects;
    }
    
    // This is where you would map the `azureProjects` data to the `Project[]` type.
    // Since the structure is unknown, we will continue to return mock data.
    console.log(`Found ${azureProjects.length} projects in Azure DevOps, but returning mock data for now.`);
    return mockProjects;
}

export function getProjectById(id: string): Project | undefined {
  return mockProjects.find(p => p.id === id);
}

export function getBadges(): Badge[] {
  return Object.values(badges);
}
