"use server";

import { explainProjectScore, type ExplainProjectScoreInput } from "@/ai/flows/explain-project-score";

export async function getScoreExplanation(input: ExplainProjectScoreInput) {
    try {
        // Add a delay to simulate network latency for better UX
        await new Promise(resolve => setTimeout(resolve, 1500));
        const result = await explainProjectScore(input);
        return { success: true, data: result };
    } catch (error) {
        console.error("Error getting score explanation:", error);
        return { success: false, error: "An unexpected error occurred while generating the explanation. Please try again later." };
    }
}
