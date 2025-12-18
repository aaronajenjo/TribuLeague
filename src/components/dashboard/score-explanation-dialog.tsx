"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { getScoreExplanation } from "@/app/actions";
import type { Project } from "@/lib/types";
import type { ExplainProjectScoreOutput } from "@/ai/flows/explain-project-score";
import { Sparkles, Bot } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

type ScoreExplanationDialogProps = {
  project: Project;
};

export function ScoreExplanationDialog({ project }: ScoreExplanationDialogProps) {
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ExplainProjectScoreOutput | null>(null);

  const handleExplainScore = async () => {
    setIsLoading(true);
    setResult(null);

    const input = {
      projectName: project.name,
      healthScore: project.healthScore,
      bugCount: project.metrics.bugCount,
      prAcceptanceRate: project.metrics.prAcceptanceRate,
      buildSuccessRate: project.metrics.buildSuccessRate,
    };

    const response = await getScoreExplanation(input);

    setIsLoading(false);
    if (response.success && response.data) {
      setResult(response.data);
    } else {
      toast({
        variant: "destructive",
        title: "Error",
        description: response.error,
      });
      setIsOpen(false);
    }
  };

  const onOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
      // Reset state on close
      setIsLoading(false);
      setResult(null);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full">
          <Sparkles className="mr-2 h-4 w-4" />
          Explain Score with AI
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[625px]">
        <DialogHeader>
          <DialogTitle>AI Score Analysis: {project.name}</DialogTitle>
          <DialogDescription>
            An AI-generated explanation of the project's health score and
            recommendations for improvement.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-6">
          {!isLoading && !result && (
            <div className="text-center p-8 flex flex-col items-center gap-4">
                <div className="bg-primary/10 p-4 rounded-full">
                    <Bot className="h-10 w-10 text-primary"/>
                </div>
              <p className="text-muted-foreground">
                Click the button below to get an AI-powered analysis.
              </p>
              <Button onClick={handleExplainScore}>
                <Sparkles className="mr-2 h-4 w-4" />
                Generate Explanation
              </Button>
            </div>
          )}
          {isLoading && (
            <div className="space-y-4">
                <div>
                    <h3 className="font-semibold mb-2">Explanation</h3>
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full mt-2" />
                    <Skeleton className="h-4 w-[80%] mt-2" />
                </div>
                <div>
                    <h3 className="font-semibold mb-2">Recommendations</h3>
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full mt-2" />
                    <Skeleton className="h-4 w-[60%] mt-2" />
                </div>
            </div>
          )}
          {result && (
            <div className="space-y-4 text-sm max-h-[60vh] overflow-y-auto pr-4">
              <div>
                <h3 className="font-semibold mb-2 text-primary">Explanation</h3>
                <p className="leading-relaxed text-muted-foreground">{result.explanation}</p>
              </div>
              <div>
                <h3 className="font-semibold mb-2 text-primary">Recommendations</h3>
                <p className="leading-relaxed text-muted-foreground">{result.recommendations}</p>
              </div>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="secondary" onClick={() => setIsOpen(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
