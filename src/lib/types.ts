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
  metrics: {
    bugCount: number;
    prAcceptanceRate: number;
    buildSuccessRate: number;
    criticalBugs: number;
    commitCount: number;
    mergeRequestCount: number;
    topContributor: {
      name: string;
      avatarUrl: string;
    } | null;
  };
  historicalData: HistoricalData[];
  badges: Badge[];
}
