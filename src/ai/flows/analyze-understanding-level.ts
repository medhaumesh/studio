'use server';

/**
 * @fileOverview Cognitive analysis flow to analyze user's understanding level of a topic.
 *
 * - analyzeUnderstandingLevel - Analyzes the user's understanding level based on input.
 * - AnalyzeUnderstandingLevelInput - Input type for the analyzeUnderstandingLevel function.
 * - AnalyzeUnderstandingLevelOutput - Return type for the analyzeUnderstandingLevel function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeUnderstandingLevelInputSchema = z.object({
  studyMaterial: z.string().describe('Study material or notes provided by the user.'),
  topicOfInterest: z.string().describe('The specific topic the user wants to understand.'),
});

export type AnalyzeUnderstandingLevelInput = z.infer<typeof AnalyzeUnderstandingLevelInputSchema>;

const AnalyzeUnderstandingLevelOutputSchema = z.object({
  understandingLevel: z.string().describe('The analyzed understanding level of the user (e.g., beginner, intermediate, advanced).'),
  knowledgeGaps: z.string().describe('Specific knowledge gaps identified in the user understanding.'),
});

export type AnalyzeUnderstandingLevelOutput = z.infer<typeof AnalyzeUnderstandingLevelOutputSchema>;

export async function analyzeUnderstandingLevel(input: AnalyzeUnderstandingLevelInput): Promise<AnalyzeUnderstandingLevelOutput> {
  return analyzeUnderstandingLevelFlow(input);
}

const analyzeUnderstandingLevelPrompt = ai.definePrompt({
  name: 'analyzeUnderstandingLevelPrompt',
  input: {schema: AnalyzeUnderstandingLevelInputSchema},
  output: {schema: AnalyzeUnderstandingLevelOutputSchema},
  prompt: `Analyze the user's understanding of the topic "{{{topicOfInterest}}}" based on the following study material:"{{{studyMaterial}}}". Identify their understanding level (beginner, intermediate, advanced) and any specific knowledge gaps they may have.
`,
});

const analyzeUnderstandingLevelFlow = ai.defineFlow(
  {
    name: 'analyzeUnderstandingLevelFlow',
    inputSchema: AnalyzeUnderstandingLevelInputSchema,
    outputSchema: AnalyzeUnderstandingLevelOutputSchema,
  },
  async input => {
    const {output} = await analyzeUnderstandingLevelPrompt(input);
    return output!;
  }
);
