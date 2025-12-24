'use server';

/**
 * @fileOverview Generates personalized explanations of a topic, tailored to the user's current understanding level and using relevant examples.
 *
 * - generatePersonalizedExplanation - A function that handles the generation of personalized explanations.
 * - GeneratePersonalizedExplanationInput - The input type for the generatePersonalizedExplanation function.
 * - GeneratePersonalizedExplanationOutput - The return type for the generatePersonalizedExplanation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneratePersonalizedExplanationInputSchema = z.object({
  topic: z.string().describe('The topic to explain.'),
  understandingLevel: z.string().describe('The user\\'s current understanding level of the topic.'),
  relevantExamples: z.string().describe('Examples related to the user\\'s interests or existing knowledge.'),
});
export type GeneratePersonalizedExplanationInput = z.infer<typeof GeneratePersonalizedExplanationInputSchema>;

const GeneratePersonalizedExplanationOutputSchema = z.object({
  explanation: z.string().describe('A personalized explanation of the topic.'),
});
export type GeneratePersonalizedExplanationOutput = z.infer<typeof GeneratePersonalizedExplanationOutputSchema>;

export async function generatePersonalizedExplanation(input: GeneratePersonalizedExplanationInput): Promise<GeneratePersonalizedExplanationOutput> {
  return generatePersonalizedExplanationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generatePersonalizedExplanationPrompt',
  input: {schema: GeneratePersonalizedExplanationInputSchema},
  output: {schema: GeneratePersonalizedExplanationOutputSchema},
  prompt: `You are an expert tutor specializing in creating personalized explanations.

  Based on the user's current understanding level and relevant examples, provide a clear and concise explanation of the topic.

  Topic: {{{topic}}}
  Understanding Level: {{{understandingLevel}}}
  Relevant Examples: {{{relevantExamples}}}

  Explanation:`, // add a closing tag for the explanation
});

const generatePersonalizedExplanationFlow = ai.defineFlow(
  {
    name: 'generatePersonalizedExplanationFlow',
    inputSchema: GeneratePersonalizedExplanationInputSchema,
    outputSchema: GeneratePersonalizedExplanationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
