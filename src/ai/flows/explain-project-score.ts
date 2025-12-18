'use server';

/**
 * @fileOverview An AI agent to explain a project's health score and provide recommendations.
 * 
 * - explainProjectScore - A function that handles the explanation of the project score.
 * - ExplainProjectScoreInput - The input type for the explainProjectScore function.
 * - ExplainProjectScoreOutput - The return type for the explainProjectScore function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExplainProjectScoreInputSchema = z.object({
  projectName: z.string().describe('The name of the project.'),
  healthScore: z.number().describe('The overall health score of the project.'),
  tasksCompleted: z.number().describe('The number of tasks completed in the project.'),
  mergeRequestCount: z.number().describe('The number of merge requests in the project.'),
});
export type ExplainProjectScoreInput = z.infer<typeof ExplainProjectScoreInputSchema>;

const ExplainProjectScoreOutputSchema = z.object({
  explanation: z.string().describe('The AI-generated explanation of the project health score.'),
  recommendations: z.string().describe('Actionable recommendations for improving the project health score.'),
});
export type ExplainProjectScoreOutput = z.infer<typeof ExplainProjectScoreOutputSchema>;

export async function explainProjectScore(input: ExplainProjectScoreInput): Promise<ExplainProjectScoreOutput> {
  return explainProjectScoreFlow(input);
}

const explainProjectScorePrompt = ai.definePrompt({
  name: 'explainProjectScorePrompt',
  input: {schema: ExplainProjectScoreInputSchema},
  output: {schema: ExplainProjectScoreOutputSchema},
  prompt: `You are an AI assistant that explains project health scores and provides recommendations for improvement.

  Project Name: {{projectName}}
  Health Score: {{healthScore}}
  Tasks Completed: {{tasksCompleted}}
  Merge Request Count: {{mergeRequestCount}}

  Based on the above information, explain why the project has the given health score and provide actionable recommendations to improve the score.
`,
});

const explainProjectScoreFlow = ai.defineFlow(
  {
    name: 'explainProjectScoreFlow',
    inputSchema: ExplainProjectScoreInputSchema,
    outputSchema: ExplainProjectScoreOutputSchema,
  },
  async input => {
    const {output} = await explainProjectScorePrompt(input);
    return output!;
  }
);
