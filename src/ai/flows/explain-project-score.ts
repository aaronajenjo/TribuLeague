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
  bugCount: z.number().describe('The number of open bugs in the project.'),
  prAcceptanceRate: z.number().describe('The pull request acceptance rate (0-1).'),
  buildSuccessRate: z.number().describe('The build success rate (0-1).'),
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
  Bug Count: {{bugCount}}
  PR Acceptance Rate: {{prAcceptanceRate}}
  Build Success Rate: {{buildSuccessRate}}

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
