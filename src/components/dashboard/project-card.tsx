import Image from 'next/image';
import type { Project } from "@/lib/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CheckCircle, GitMerge, Trophy, AlertCircle, TestTube } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Separator } from '../ui/separator';

type ProjectCardProps = {
  project: Project;
  rank: number;
};

const scoreColor = (score: number) => {
  if (score > 80) return "text-green-500";
  if (score > 60) return "text-yellow-500";
  return "text-red-500";
};

const rankColor = (rank: number) => {
    if (rank === 1) return "text-amber-400";
    if (rank === 2) return "text-slate-400";
    if (rank === 3) return "text-amber-600";
    return "text-slate-500";
}

export function ProjectCard({ project, rank }: ProjectCardProps) {
  return (
    <Card className="flex flex-col bg-white shadow-md hover:shadow-xl transition-shadow duration-300">
      <CardHeader className="p-4">
        <div className="flex items-start justify-between">
            <div>
                <CardTitle className="text-lg font-bold text-slate-800">{project.name}</CardTitle>
                <CardDescription className="text-sm">{project.team}</CardDescription>
            </div>
            <div className={`flex items-center gap-1 font-bold text-lg ${rankColor(rank)}`}>
                <Trophy className="size-5"/>
                <span>#{rank}</span>
            </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1 p-4">
        <div className="mb-4">
            <h3 className="text-sm font-medium text-slate-500 mb-2">Top Contributor</h3>
            {project.metrics.topContributor ? (
                <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-lg">
                    <Avatar className="h-10 w-10 border-2 border-white">
                        <AvatarImage src={project.metrics.topContributor.avatarUrl} alt={project.metrics.topContributor.name} data-ai-hint="user avatar" />
                        <AvatarFallback>{project.metrics.topContributor.name.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div>
                        <p className="font-semibold text-slate-900">{project.metrics.topContributor.name}</p>
                        <p className="text-xs text-slate-500">Best Employee</p>
                    </div>
                </div>
            ) : (
                <div className="text-center text-slate-500 py-4">No contributor data</div>
            )}
        </div>

        <Separator className="my-4" />

        <div>
            <h3 className="text-sm font-medium text-slate-500 mb-3">Project Stats</h3>
            <div className="space-y-3 text-sm">
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2 text-slate-600"><AlertCircle className="size-4 text-yellow-500" /> Tareas Abiertas:</div>
                    <div className="font-bold text-slate-800 text-base">{project.metrics.tasksOpened}</div>
                </div>
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2 text-slate-600"><CheckCircle className="size-4 text-green-500" /> Tareas Realizadas:</div>
                    <div className="font-bold text-slate-800 text-base">{project.metrics.tasksClosed}</div>
                </div>

                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2 text-slate-600"><GitMerge className="size-4" /> Merge Requests:</div>
                    <div className="font-bold text-slate-800 text-base">{project.metrics.mergeRequestCount}</div>
                </div>
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2 text-slate-600"><TestTube className="size-4 text-blue-500" /> Code Coverage:</div>
                    <div className="font-bold text-slate-800 text-base">{project.metrics.codeCoverage !== null ? `${project.metrics.codeCoverage}%` : 'N/A'}</div>
                </div>
            </div>
        </div>
      </CardContent>
      <CardFooter className="p-4 bg-slate-50/50 flex-col items-stretch gap-4">
          <div className="flex items-center justify-between w-full">
            <p className="text-sm text-slate-600">Health Score</p>
            <p className={`text-2xl font-bold ${scoreColor(project.healthScore)}`}>
              {project.healthScore}
            </p>
          </div>
      </CardFooter>
    </Card>
  );
}
