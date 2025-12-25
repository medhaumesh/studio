'use server';

import { z } from 'zod';
import { analyzeUnderstandingLevel } from '@/ai/flows/analyze-understanding-level';
import { generatePersonalizedExplanation } from '@/ai/flows/generate-personalized-explanations';
import { incorporateUserFeedback } from '@/ai/flows/incorporate-user-feedback';
import type { AnalysisResult, ExplanationResult } from './lib/types';

const analysisFormSchema = z.object({
  studyMaterial: z.string().optional(),
  userQuestions: z.string().optional(),
  topicOfInterest: z.string().min(2, 'Topic of interest is required.'),
}).refine(data => data.studyMaterial || data.userQuestions, {
  message: "Either study material or your questions must be provided.",
  path: ["studyMaterial"], // Attach error to a field for display
});


export async function getAnalysisQuestions(
  data: z.infer<typeof analysisFormSchema>
): Promise<{ data: AnalysisResult | null; error: string | null }> {
  const validatedFields = analysisFormSchema.safeParse(data);

  if (!validatedFields.success) {
    return { data: null, error: 'Invalid input.' };
  }

  const { studyMaterial, userQuestions, topicOfInterest } = validatedFields.data;

  try {
    const analysis = await analyzeUnderstandingLevel({
      studyMaterial: studyMaterial || '',
      userQuestions: userQuestions || '',
      topicOfInterest,
    });

    return {
      data: {
        questions: analysis.questions
      },
      error: null,
    };
  } catch (e) {
    console.error(e);
    return { data: null, error: 'Failed to process your request. Please try again.' };
  }
}

const explanationFormSchema = z.object({
  topic: z.string(),
  learningStyle: z.string(),
  interests: z.string(),
  correctAnswers: z.number(),
  totalQuestions: z.number(),
});


export async function getPersonalizedExplanation(
  data: z.infer<typeof explanationFormSchema>
): Promise<{ data: ExplanationResult | null; error: string | null }> {
    const validatedFields = explanationFormSchema.safeParse(data);

    if (!validatedFields.success) {
        return { data: null, error: 'Invalid input for explanation.' };
    }

    const { topic, learningStyle, interests, correctAnswers, totalQuestions } = validatedFields.data;

    const score = correctAnswers / totalQuestions;
    let understandingLevel = 'beginner';
    if (score > 0.8) {
        understandingLevel = 'advanced';
    } else if (score > 0.5) {
        understandingLevel = 'intermediate';
    }

    try {
        const result = await generatePersonalizedExplanation({
            topic: topic,
            understandingLevel: understandingLevel,
            relevantExamples: interests || 'general real-world examples',
        });
        return { data: { explanation: result.explanation, understandingLevel }, error: null };
    } catch (e) {
        console.error(e);
        return { data: null, error: 'Failed to generate explanation.' };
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
