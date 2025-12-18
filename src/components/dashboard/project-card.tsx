import Image from 'next/image';
import type { Project, Badge as BadgeType, BadgeId } from "@/lib/types";
import placeholderImageData from '@/lib/placeholder-images.json';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Bug, GitPullRequest, ShieldCheck, Trophy, Flame, GitCommit, GitMerge, UserCircle } from "lucide-react";
import { TrendChart } from "./trend-chart";
import { ScoreExplanationDialog } from './score-explanation-dialog';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Separator } from '../ui/separator';

type ProjectCardProps = {
  project: Project;
};

const badgeIcons: Record<BadgeId, React.ElementType> = {
  stable: ShieldCheck,
  topPerformer: Trophy,
  hotStreak: Flame,
  bugSlayer: Bug,
};

const scoreColor = (score: number) => {
  if (score > 90) return "text-accent";
  if (score > 75) return "text-chart-4";
  return "text-destructive";
};

export function ProjectCard({ project }: ProjectCardProps) {
  const { placeholderImages } = placeholderImageData;
  const avatar = placeholderImages.find(img => img.id === project.avatarId);

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-row items-start gap-4 space-y-0">
        {avatar && (
            <Image 
                src={avatar.imageUrl} 
                alt={project.name} 
                width={48} 
                height={48}
                className="rounded-lg border"
                data-ai-hint={avatar.imageHint}
            />
        )}
        <div className="flex-1">
          <CardTitle>{project.name}</CardTitle>
          <CardDescription>{project.team}</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="flex-1">
        <div className="flex justify-between items-start mb-4">
          <div>
            <p className="text-sm text-muted-foreground">Health Score</p>
            <p className={`text-5xl font-bold ${scoreColor(project.healthScore)}`}>
              {project.healthScore}
            </p>
          </div>
          <div className="h-[80px] w-[150px]">
            <p className="text-sm text-muted-foreground mb-1 text-right">Score Trend</p>
            <TrendChart data={project.historicalData} />
          </div>
        </div>
        
        <Separator className="my-4" />

        <div>
            <h3 className="text-sm font-medium text-muted-foreground mb-3">Project Activity</h3>
            <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground"><GitCommit className="size-4" /> Total Commits:</div>
                <div className="font-semibold">{project.metrics.commitCount}</div>

                <div className="flex items-center gap-2 text-muted-foreground"><GitMerge className="size-4" /> Merge Requests:</div>
                <div className="font-semibold">{project.metrics.mergeRequestCount}</div>
                
                <div className="flex items-center gap-2 text-muted-foreground col-span-2"><UserCircle className="size-4" /> Top Contributor:</div>
                {project.metrics.topContributor ? (
                    <div className="col-span-2 flex items-center gap-2">
                         <Avatar className="h-6 w-6 border">
                            <AvatarImage src={project.metrics.topContributor.avatarUrl} alt={project.metrics.topContributor.name} data-ai-hint="user avatar" />
                            <AvatarFallback>{project.metrics.topContributor.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <span className="font-semibold">{project.metrics.topContributor.name}</span>
                    </div>
                ) : (
                    <div className="col-span-2 text-muted-foreground">No contributor data</div>
                )}
            </div>
        </div>

      </CardContent>
      <CardFooter className="flex-col items-start gap-4 pt-6">
        <div className="flex items-center gap-2">
            <p className="text-sm text-muted-foreground">Badges:</p>
            <TooltipProvider>
              <div className="flex gap-2">
                {project.badges.length > 0 ? project.badges.map((badge) => {
                  const Icon = badgeIcons[badge.id];
                  if (!Icon) return null;
                  return (
                    <Tooltip key={badge.id}>
                      <TooltipTrigger>
                        <Icon className={`h-6 w-6 ${badge.color}`} />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="font-semibold">{badge.name}</p>
                        <p>{badge.description}</p>
                      </TooltipContent>
                    </Tooltip>
                  )
                }) : <span className="text-sm text-muted-foreground">No badges yet.</span>}
              </div>
            </TooltipProvider>
        </div>
        {/* <ScoreExplanationDialog project={project}/> */}
      </CardFooter>
    </Card>
  );
}
