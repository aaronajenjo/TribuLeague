import type { Project, Badge, BadgeId } from './types';
import { getGitLabProjects, getProjectDetails } from './gitlab';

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
      commitCount: 150,
      mergeRequestCount: 30,
      topContributor: {
        name: 'j.doe',
        avatarUrl: 'https://picsum.photos/seed/user1/40/40'
      }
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

async function transformGitLabProjectToProject(gitLabProject: any): Promise<Project> {
    const details = await getProjectDetails(gitLabProject.id);

    // Stable metrics based on real data to avoid randomness on refresh
    const bugCount = 0; // GitLab API doesn't provide this, setting to 0 for now
    const criticalBugs = 0;
    const prAcceptanceRate = details.mergeRequestCount > 0 ? 1 : 0; // Simplified: 100% if any MRs exist
    const buildSuccessRate = 1; // Simplified: 100%

    // A more stable health score formula based on activity
    const activityScore = Math.min(details.commitCount / 10, 50) + Math.min(details.mergeRequestCount, 50);
    const healthScore = 50 + Math.floor(activityScore / 2);


    return {
        id: gitLabProject.id.toString(),
        name: gitLabProject.name,
        team: gitLabProject.namespace.name || 'Default Team',
        avatarId: 'project-aurora', // Default avatar for now
        rank: 0, // Rank will be calculated later
        healthScore: healthScore,
        metrics: {
            bugCount: bugCount,
            prAcceptanceRate: prAcceptanceRate,
            buildSuccessRate: buildSuccessRate,
            criticalBugs: criticalBugs,
            commitCount: details.commitCount,
            mergeRequestCount: details.mergeRequestCount,
            topContributor: details.topContributor,
        },
        historicalData: [ // Placeholder historical data
            { date: '2024-06-01', healthScore: healthScore - 3 },
            { date: '2024-06-08', healthScore: healthScore - 1 },
            { date: '2024-06-15', healthScore: healthScore + 1 },
            { date: '2024-06-22', healthScore: healthScore },
        ],
        badges: [],
    };
}

export async function getProjects(): Promise<Project[]> {
  try {
    const gitlabProjects = await getGitLabProjects();

    if (gitlabProjects && gitlabProjects.length > 0) {
        let projects = await Promise.all(
          gitlabProjects
            .filter(p => p.path_with_namespace && !p.path_with_namespace.toLowerCase().includes('/templates/'))
            .map(transformGitLabProjectToProject)
        );
        
        projects.sort((a, b) => b.healthScore - a.healthScore);
        
        projects = projects.map((project, index) => ({
            ...project,
            rank: index + 1
        }));

        return projects;
    }
  } catch (error) {
    console.error("Failed to fetch projects from GitLab, falling back to configured projects.", error);
  }

  return Promise.resolve(configuredProjects);
}

export function getProjectById(id: string): Project | undefined {
  return configuredProjects.find(p => p.id === id);
}

export function getBadges(): Badge[] {
  return Object.values(badges);
}
