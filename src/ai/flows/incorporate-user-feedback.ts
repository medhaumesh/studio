'use server';
/**
 * @fileOverview Implements a flow to incorporate user feedback on explanations and examples.
 *
 * - incorporateUserFeedback - A function that handles the process of incorporating user feedback.
 * - IncorporateUserFeedbackInput - The input type for the incorporateUserFeedback function.
 * - IncorporateUserFeedbackOutput - The return type for the incorporateUserFeedback function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const IncorporateUserFeedbackInputSchema = z.object({
  explanation: z.string().describe('The explanation or example provided to the user.'),
  feedback: z.string().describe('The user feedback on the explanation or example.'),
  topic: z.string().describe('The topic the explanation was about'),
  understandingLevel: z.string().describe("The user's perceived understanding level of the topic prior to the explanation."),
  learningStyle: z.string().describe('The user preferred learning style.'),
});
export type IncorporateUserFeedbackInput = z.infer<typeof IncorporateUserFeedbackInputSchema>;

const IncorporateUserFeedbackOutputSchema = z.object({
  revisedExplanation: z.string().describe('The revised explanation incorporating the user feedback.'),
});
export type IncorporateUserFeedbackOutput = z.infer<typeof IncorporateUserFeedbackOutputSchema>;

export async function incorporateUserFeedback(input: IncorporateUserFeedbackInput): Promise<IncorporateUserFeedbackOutput> {
  return incorporateUserFeedbackFlow(input);
}

const prompt = ai.definePrompt({
  name: 'incorporateUserFeedbackPrompt',
  input: {schema: IncorporateUserFeedbackInputSchema},
  output: {schema: IncorporateUserFeedbackOutputSchema},
  prompt: `You are an AI assistant designed to refine educational explanations based on user feedback.

  A user studying "{{topic}}" has provided the following feedback on an explanation:

  Original Explanation:
  """{{explanation}}"""

  Feedback:
  """{{feedback}}"""

  The user's understanding level was: {{understandingLevel}} and their learning style is: {{learningStyle}}.

  Revise the original explanation to better suit the user's needs, considering their feedback, current understanding level, and learning style. Ensure the revised explanation is clear, concise, and addresses the user's specific concerns.

  Revised Explanation:`, // No Handlebars await() calls here.
});

const incorporateUserFeedbackFlow = ai.defineFlow(
  {
    name: 'incorporateUserFeedbackFlow',
    inputSchema: IncorporateUserFeedbackInputSchema,
    outputSchema: IncorporateUserFeedbackOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return { revisedExplanation: output!.revisedExplanation };
  }
);
