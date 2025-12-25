'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { getRevisedExplanation } from '@/app/actions';
import type { FullAnalysis, FeedbackFormData } from '@/lib/types';
import { Loader2, RefreshCw, ThumbsDown, ThumbsUp, MessageSquarePlus } from 'lucide-react';
import { Separator } from '../ui/separator';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '../ui/badge';

interface ExplanationCardProps {
  analysisResult: FullAnalysis;
  onReset: () => void;
}

const feedbackSchema = z.object({
  feedback: z.string().min(10, 'Please provide at least 10 characters of feedback.'),
});

export function ExplanationCard({ analysisResult, onReset }: ExplanationCardProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [revisedExplanation, setRevisedExplanation] = useState<string | null>(null);
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const { toast } = useToast();

  const form = useForm<FeedbackFormData>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: {
      feedback: '',
    },
  });

  async function onSubmit(data: FeedbackFormData) {
    setIsSubmitting(true);
    const result = await getRevisedExplanation({
      ...data,
      explanation: revisedExplanation || analysisResult.explanation,
      topic: analysisResult.topic,
      understandingLevel: analysisResult.understandingLevel,
      learningStyle: analysisResult.learningStyle,
    });

    if (result.error || !result.data) {
       toast({
        title: "Revision Failed",
        description: result.error || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } else {
      setRevisedExplanation(result.data.revisedExplanation);
       toast({
        title: "Explanation Updated",
        description: "Your follow-up question has been answered.",
      });
    }
    setIsSubmitting(false);
    setShowFeedbackForm(false); // Hide form after submission
    form.reset();
  }
  
  const handleFeedbackChoice = (wasHelpful: boolean) => {
    if(wasHelpful) {
        toast({
            title: "Great!",
            description: "Glad we could help you clarify the topic.",
        });
        setShowFeedbackForm(false);
    } else {
        setShowFeedbackForm(true);
    }
  }

  const currentExplanation = revisedExplanation || analysisResult.explanation;

  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <CardTitle>Personalized Explanation for "{analysisResult.topic}"</CardTitle>
        <div className="flex items-center gap-2 pt-2">
            <CardDescription>
            Based on your answers, here's a tailored explanation. Your assessed level:
            </CardDescription>
            <Badge variant="secondary" className="capitalize">{analysisResult.understandingLevel}</Badge>
        </div>
      </CardHeader>
      <CardContent className="prose prose-blue dark:prose-invert max-w-none text-base">
        <p className="whitespace-pre-wrap">{currentExplanation}</p>
      </CardContent>

      <CardFooter className="bg-muted/50 p-6 flex flex-col items-start gap-4">
        {!showFeedbackForm ? (
             <div className="w-full space-y-4">
                <h3 className="font-semibold text-foreground">Continue your learning journey:</h3>
                <div className="flex flex-wrap gap-2">
                    <Button onClick={onReset} variant="secondary">
                        <RefreshCw className="mr-2" /> Start a New Topic
                    </Button>
                     <Button onClick={() => setShowFeedbackForm(true)} variant="outline">
                        <MessageSquarePlus className="mr-2" /> Ask a Follow-up
                    </Button>
                </div>
            </div>
        ) : (
          <div className="w-full space-y-4">
             <h3 className="font-semibold text-foreground">Ask a follow-up question</h3>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="w-full space-y-4">
                <FormField
                  control={form.control}
                  name="feedback"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Textarea placeholder="e.g., 'Can you explain the part about... using a different analogy?' or 'What's the difference between X and Y?'" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex gap-2">
                    <Button type="submit" disabled={isSubmitting}>
                      {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Get Answer
                    </Button>
                    <Button variant="ghost" onClick={() => { setShowFeedbackForm(false); form.reset(); }}>
                        Cancel
                    </Button>
                </div>
              </form>
            </Form>
          </div>
        )}
      </CardFooter>
    </Card>
  );
}
