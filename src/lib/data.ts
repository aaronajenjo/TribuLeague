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
    badges: [badges.hotStreak],
  },
  // You can add more projects here
];

export async function getProjects(): Promise<Project[]> {
    // The app is now using the local 'configuredProjects' list.
    // The Azure DevOps API call has been disabled due to network issues.
    return Promise.resolve(configuredProjects);
}

export function getProjectById(id: string): Project | undefined {
  return configuredProjects.find(p => p.id === id);
}

export function getBadges(): Badge[] {
  return Object.values(badges);
}
