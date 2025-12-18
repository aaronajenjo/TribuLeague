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
    const bugCount = Math.floor(Math.random() * 50);
    const criticalBugs = Math.floor(bugCount * 0.1);
    const prAcceptanceRate = 0.8 + Math.random() * 0.2;
    const buildSuccessRate = 0.9 + Math.random() * 0.1;

    const healthScore = Math.round(
        (1 - (bugCount / 100)) * 50 +
        (prAcceptanceRate) * 25 +
        (buildSuccessRate) * 25
    );

    const details = await getProjectDetails(gitLabProject.id);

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
