'use server';

/**
 * @fileOverview Cognitive analysis flow to generate questions to test a user's understanding of a topic.
 *
 * - analyzeUnderstandingLevel - Generates questions based on the user's input.
 * - AnalyzeUnderstandingLevelInput - Input type for the analyzeUnderstandingLevel function.
 * - AnalyzeUnderstandingLevelOutput - Return type for the analyzeUnderstandingLevel function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeUnderstandingLevelInputSchema = z.object({
  studyMaterial: z.string().describe('Study material or notes provided by the user. Can be empty if userQuestions is provided.'),
  userQuestions: z.string().describe("Questions the user has about the topic. Can be empty if studyMaterial is provided."),
  topicOfInterest: z.string().describe('The specific topic the user wants to understand.'),
});

export type AnalyzeUnderstandingLevelInput = z.infer<typeof AnalyzeUnderstandingLevelInputSchema>;

const AnalyzeUnderstandingLevelOutputSchema = z.object({
  questions: z.array(z.object({
    question: z.string().describe('A multiple-choice question to test understanding.'),
    options: z.array(z.string()).describe('A list of possible answers.'),
    correctAnswer: z.string().describe('The correct answer from the options.'),
    explanation: z.string().describe('A brief explanation for the correct answer.'),
  })).describe('A list of questions to assess the user\'s understanding.'),
});

export type AnalyzeUnderstandingLevelOutput = z.infer<typeof AnalyzeUnderstandingLevelOutputSchema>;

export async function analyzeUnderstandingLevel(input: AnalyzeUnderstandingLevelInput): Promise<AnalyzeUnderstandingLevelOutput> {
  return analyzeUnderstandingLevelFlow(input);
}

const analyzeUnderstandingLevelPrompt = ai.definePrompt({
  name: 'analyzeUnderstandingLevelPrompt',
  input: {schema: AnalyzeUnderstandingLevelInputSchema},
  output: {schema: AnalyzeUnderstandingLevelOutputSchema},
  prompt: `You are an AI assistant that helps users learn by assessing their understanding. The user wants to learn about "{{{topicOfInterest}}}".

  Your task is to generate 3-4 multiple-choice questions to assess their understanding. For each question, provide options, the correct answer, and a brief explanation for the answer.

  Use the following information provided by the user to create the questions. Prioritize the user's questions if provided; otherwise, use the study material.

  {{#if userQuestions}}
  User's Questions:
  """
  {{{userQuestions}}}
  """
  Create questions that clarify the concepts underlying the user's questions.
  {{else}}
  Study Material:
  """
  {{{studyMaterial}}}
  """
  Create questions based on the key concepts in this material.
  {{/if}}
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
