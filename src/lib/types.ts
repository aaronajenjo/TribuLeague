
export interface Project {
  id: string;
  name: string;
  team: string;
  avatarId: string;
  rank: number;
  previousRank?: number;
  healthScore: number;
  monthlyScore?: number;
  metrics: {
    tasksOpened: number;
    tasksClosed: number;
    monthlyTasksOpened: number;
    monthlyTasksClosed: number;
    mergeRequestCount: number;
    monthlyMergeRequests: number;
    topContributor: {
      name: string;
      avatarUrl: string;
    } | null;
  };
}
