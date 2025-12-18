export interface ProviderProject {
  id: string;
  name: string;
  team: string;
}

export interface ProjectDetails {
  tasksOpened: number;
  tasksClosed: number;
  monthlyTasksOpened: number;
  monthlyTasksClosed: number;
  mergeRequestCount: number;
  monthlyMergeRequests: number;
  topContributor: { name: string; avatarUrl: string } | null;
}

export interface DataProvider {
  getProjects: () => Promise<ProviderProject[]>;
  getProjectDetails: (projectId: string) => Promise<ProjectDetails>;
}
