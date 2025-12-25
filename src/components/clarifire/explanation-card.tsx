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
import { Loader2, RefreshCw, ThumbsDown, ThumbsUp } from 'lucide-react';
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
    setRevisedExplanation(null);
    const result = await getRevisedExplanation({
      ...data,
      explanation: analysisResult.explanation,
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
        title: "Explanation Revised",
        description: "Your feedback has been incorporated.",
      });
    }
    setIsSubmitting(false);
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
        <p className="whitespace-pre-wrap">{analysisResult.explanation}</p>
      </CardContent>

      {revisedExplanation && (
        <>
          <Separator className="my-6" />
          <CardHeader>
            <CardTitle>Revised Explanation</CardTitle>
            <CardDescription>Here is an updated explanation based on your feedback.</CardDescription>
          </CardHeader>
          <CardContent className="prose prose-blue dark:prose-invert max-w-none text-base">
            <p className="whitespace-pre-wrap">{revisedExplanation}</p>
          </CardContent>
        </>
      )}

      <CardFooter className="bg-muted/50 p-6 flex flex-col items-start gap-4">
        {!showFeedbackForm && !revisedExplanation && (
            <>
                <h3 className="font-semibold text-foreground">Was this explanation helpful?</h3>
                <div className="flex gap-2">
                    <Button variant="outline" onClick={() => handleFeedbackChoice(true)}><ThumbsUp className="mr-2"/> Yes, it was!</Button>
                    <Button variant="outline" onClick={() => handleFeedbackChoice(false)}><ThumbsDown className="mr-2" /> Not quite</Button>
                </div>
            </>
        )}

        {showFeedbackForm && !revisedExplanation && (
          <div className="w-full space-y-4">
             <h3 className="font-semibold text-foreground">How can we improve it?</h3>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="w-full space-y-4">
                <FormField
                  control={form.control}
                  name="feedback"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Textarea placeholder="e.g., 'Can you explain the part about... using a different analogy?'" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Revise Explanation
                </Button>
              </form>
            </Form>
          </div>
        )}

        {(revisedExplanation || (showFeedbackForm === false && analysisResult)) &&
            <div className="w-full pt-4">
                <Button onClick={onReset} variant="secondary">
                    <RefreshCw className="mr-2" /> Start a new topic
                </Button>
            </div>
        }
      </CardFooter>
    </Card>
  );
}
