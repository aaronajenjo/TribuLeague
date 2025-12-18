import type { LucideIcon } from 'lucide-react';

export type BadgeId = 'stable' | 'topPerformer' | 'hotStreak' | 'bugSlayer';

export interface Badge {
  id: BadgeId;
  name: string;
  description: string;
  color: string;
}

export interface HistoricalData {
  date: string;
  healthScore: number;
}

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
  historicalData: HistoricalData[];
  badges: Badge[];
}
