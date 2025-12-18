import type { Project } from "@/lib/types";
import { Crown, ArrowUp, GitMerge, AlertCircle, CheckCircle } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type LeaderboardProps = {
  projects: Project[];
};

export function Leaderboard({ projects }: LeaderboardProps) {
  if (projects.length === 0) {
    return null;
  }

  return (
    <div className="bg-white p-6 rounded-xl shadow-md border border-slate-200">
      <div className="flex items-center gap-3 mb-4">
        <Crown className="size-6 text-amber-500" />
        <h2 className="text-2xl font-bold text-slate-800">Top 5 - Monthly Movers</h2>
      </div>
      <p className="text-slate-500 mb-6">Projects with the highest performance in the last 30 days.</p>
      
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[50px]">Rank</TableHead>
            <TableHead>Project</TableHead>
            <TableHead className="text-center">Merge Requests</TableHead>
            <TableHead className="text-center">Tasks Opened</TableHead>
            <TableHead className="text-center">Tasks Closed</TableHead>
            <TableHead className="text-right">Monthly Score</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {projects.map((project, index) => (
            <TableRow key={project.id}>
              <TableCell>
                <div className={`flex items-center justify-center h-8 w-8 rounded-full font-bold ${index < 3 ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-600'}`}>
                  {index + 1}
                </div>
              </TableCell>
              <TableCell>
                <div className="font-bold text-slate-900 text-base">{project.name}</div>
                <div className="text-sm text-slate-500">{project.team}</div>
              </TableCell>
              <TableCell className="text-center">
                <div className="flex items-center justify-center gap-2 font-semibold text-slate-700">
                  <GitMerge className="size-4" />
                  {project.metrics.monthlyMergeRequests}
                </div>
              </TableCell>
              <TableCell className="text-center">
                <div className="flex items-center justify-center gap-2 font-semibold text-yellow-600">
                  <AlertCircle className="size-4" />
                  {project.metrics.monthlyTasksOpened}
                </div>
              </TableCell>
              <TableCell className="text-center">
                <div className="flex items-center justify-center gap-2 font-semibold text-green-600">
                  <CheckCircle className="size-4" />
                  {project.metrics.monthlyTasksClosed}
                </div>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-2 text-blue-600 font-bold text-lg">
                  <ArrowUp className="size-5" />
                  <span>{project.monthlyScore}</span>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
