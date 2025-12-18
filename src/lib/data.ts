import type { Project, Badge, BadgeId, HistoricalData } from './types';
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
    historicalData: [
      { date: '2024-06-01', healthScore: 82 },
      { date: '2024-06-08', healthScore: 83 },
      { date: '2024-06-15', healthScore: 83 },
      { date: '2024-06-22', healthScore: 85 },
    ],
    badges: [],
  },
];

const calculateHealthScore = (
  tasksClosed: number, 
  tasksOpened: number, 
  mergeRequestCount: number,
): number => {
    // Weight for each metric
    const closedTasksWeight = 0.5;
    const openTasksWeight = -0.3;
    const mrWeight = 0.2;

    // Calculate score components
    const closedTasksScore = Math.log1p(tasksClosed) * closedTasksWeight;
    const openTasksScore = Math.log1p(tasksOpened) * openTasksWeight;
    const mrScore = Math.log1p(mergeRequestCount) * mrWeight;
    
    // The base score is 50.
    const rawScore = 50 + (closedTasksScore + openTasksScore + mrScore) * 10;
    
    // Ensure the score is within the 0-100 range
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


async function transformGitLabProjectToProject(gitLabProject: any): Promise<Project> {
    const details = await getProjectDetails(gitLabProject.id);
    
    const historicalData: HistoricalData[] = details.weeklyCommits.map(weekly => {
        const weeklyCommitScore = Math.min(weekly.count * 2, 50);
        const score = 50 + weeklyCommitScore;
        return {
            date: weekly.date,
            healthScore: Math.min(100, Math.floor(score)),
        }
    });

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
        id: gitLabProject.id.toString(),
        name: gitLabProject.name,
        team: gitLabProject.namespace.name || 'Default Team',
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
        historicalData: historicalData.length > 0 ? historicalData : [{ date: new Date().toISOString(), healthScore: currentHealthScore }],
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
