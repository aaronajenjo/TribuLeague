import type { Project } from "@/lib/types";
import { Crown, ArrowUp, User } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";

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
      
      <div className="space-y-4">
        {projects.map((project, index) => (
          <div key={project.id} className="grid grid-cols-[30px_1fr_150px_100px] items-center gap-4 p-3 rounded-lg transition-colors hover:bg-slate-50">
            <span className={`text-lg font-bold ${index < 3 ? 'text-amber-500' : 'text-slate-500'}`}>#{index + 1}</span>
            <div>
              <p className="font-bold text-slate-900 text-base">{project.name}</p>
              <p className="text-sm text-slate-500">{project.team}</p>
            </div>
            <div className="flex items-center gap-3">
                {project.metrics.topContributor ? (
                    <>
                        <Avatar className="h-8 w-8 border-2 border-white">
                            <AvatarImage src={project.metrics.topContributor.avatarUrl} alt={project.metrics.topContributor.name} data-ai-hint="user avatar" />
                            <AvatarFallback>{project.metrics.topContributor.name.charAt(0).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="font-semibold text-slate-700 text-sm">{project.metrics.topContributor.name}</p>
                            <p className="text-xs text-slate-500">Top Contributor</p>
                        </div>
                    </>
                ) : (
                    <div className="flex items-center gap-2 text-slate-500">
                        <User className="size-4" />
                        <span className="text-sm">No contributor data</span>
                    </div>
                )}
            </div>
            <div className="flex items-center justify-end gap-2 text-green-600 font-bold text-lg">
              <ArrowUp className="size-5" />
              <span>{project.monthlyScore}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
