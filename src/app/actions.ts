'use server';

import { z } from 'zod';
import { analyzeUnderstandingLevel } from '@/ai/flows/analyze-understanding-level';
import { generatePersonalizedExplanation } from '@/ai/flows/generate-personalized-explanations';
import { incorporateUserFeedback } from '@/ai/flows/incorporate-user-feedback';
import type { FullAnalysis } from './lib/types';

const analysisFormSchema = z.object({
  studyMaterial: z.string().min(10, 'Study material must be at least 10 characters long.'),
  topicOfInterest: z.string().min(2, 'Topic of interest is required.'),
  learningStyle: z.string(),
  interests: z.string(),
});

export async function getAnalysisAndExplanation(
  data: z.infer<typeof analysisFormSchema>
): Promise<{ data: FullAnalysis | null; error: string | null }> {
  const validatedFields = analysisFormSchema.safeParse(data);

  if (!validatedFields.success) {
    return { data: null, error: 'Invalid input.' };
  }

  const { studyMaterial, topicOfInterest, learningStyle, interests } = validatedFields.data;

  try {
    const analysis = await analyzeUnderstandingLevel({
      studyMaterial,
      topicOfInterest,
    });

    const explanation = await generatePersonalizedExplanation({
      topic: topicOfInterest,
      understandingLevel: analysis.understandingLevel,
      relevantExamples: interests || 'general real-world examples',
    });

    return {
      data: {
        understandingLevel: analysis.understandingLevel,
        knowledgeGaps: analysis.knowledgeGaps,
        explanation: explanation.explanation,
        topic: topicOfInterest,
        learningStyle: learningStyle
      },
      error: null,
    };
  } catch (e) {
    console.error(e);
    return { data: null, error: 'Failed to process your request. Please try again.' };
  }
}

const feedbackFormSchema = z.object({
    feedback: z.string().min(5, 'Feedback must be at least 5 characters long.'),
    explanation: z.string(),
    topic: z.string(),
    understandingLevel: z.string(),
    learningStyle: z.string(),
});

export async function getRevisedExplanation(
    data: z.infer<typeof feedbackFormSchema>
): Promise<{ data: { revisedExplanation: string } | null; error: string | null }> {
    const validatedFields = feedbackFormSchema.safeParse(data);

    if (!validatedFields.success) {
        return { data: null, error: 'Invalid feedback input.' };
    }

    try {
        const result = await incorporateUserFeedback(validatedFields.data);
        return { data: result, error: null };
    } catch (e) {
        console.error(e);
        return { data: null, error: 'Failed to generate revised explanation.' };
    }
}
