'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getAnalysisQuestions } from '@/app/actions';
import type { AnalysisResult, AnalysisFormData } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';


const analysisFormSchema = z.object({
  studyMaterial: z.string().optional(),
  userQuestions: z.string().optional(),
  topicOfInterest: z.string().min(3, 'Topic of interest must be at least 3 characters long.'),
  learningStyle: z.string().default('Conceptual'),
  interests: z.string().optional(),
}).refine(data => {
    const studyMaterialProvided = data.studyMaterial && data.studyMaterial.length >= 50;
    const userQuestionsProvided = data.userQuestions && data.userQuestions.length >= 10;
    return studyMaterialProvided || userQuestionsProvided;
}, {
    message: "Please provide at least 50 characters of study material, or at least 10 characters for your questions.",
    path: ["userQuestions"], // This will now be a root-level error.
});


type AnalysisFormValues = z.infer<typeof analysisFormSchema>;

interface AnalysisFormProps {
  onAnalysisStart: (data: AnalysisFormData) => void;
  onAnalysisComplete: (result: AnalysisResult) => void;
  onAnalysisError: (error: string) => void;
  isProcessing: boolean;
}

export function AnalysisForm({ onAnalysisStart, onAnalysisComplete, onAnalysisError, isProcessing }: AnalysisFormProps) {
  const { toast } = useToast();
  const form = useForm<AnalysisFormValues>({
    resolver: zodResolver(analysisFormSchema),
    defaultValues: {
      studyMaterial: '',
      userQuestions: '',
      topicOfInterest: '',
      learningStyle: 'Conceptual',
      interests: '',
    },
     mode: 'onChange'
  });

  const { formState: { errors } } = form;

  async function onSubmit(data: AnalysisFormValues) {
    const {studyMaterial, userQuestions, topicOfInterest, learningStyle, interests} = data;
    onAnalysisStart({studyMaterial, userQuestions, topicOfInterest, learningStyle, interests: interests || ''});
    const result = await getAnalysisQuestions({studyMaterial, userQuestions, topicOfInterest});
    if (result.error || !result.data) {
      onAnalysisError(result.error || 'An unknown error occurred.');
      toast({
        title: "Analysis Failed",
        description: result.error || "Something went wrong. Please check your input and try again.",
        variant: "destructive",
      });
    } else {
      onAnalysisComplete(result.data);
    }
  }
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Start Your Learning Journey</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Tabs defaultValue="material" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="material">Study Material</TabsTrigger>
                <TabsTrigger value="questions">Your Questions</TabsTrigger>
              </TabsList>
              <TabsContent value="material">
                <FormField
                  control={form.control}
                  name="studyMaterial"
                  render={({ field }) => (
                    <FormItem className="mt-4">
                      <FormLabel>Study Material / Notes</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Paste your notes, a chapter from your textbook, or any relevant study material here..."
                          className="min-h-[150px]"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Provide the context ClariFire needs to understand your current knowledge.
                      </FormDescription>
                    </FormItem>
                  )}
                />
              </TabsContent>
              <TabsContent value="questions">
                <FormField
                  control={form.control}
                  name="userQuestions"
                  render={({ field }) => (
                    <FormItem className="mt-4">
                      <FormLabel>Your Questions</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="What questions do you have? e.g., 'What is the difference between a promise and an observable?'"
                          className="min-h-[150px]"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Enter the questions you have about the topic.
                      </FormDescription>
                    </FormItem>
                  )}
                />
              </TabsContent>
            </Tabs>
             {errors.userQuestions && (
                <p className="text-sm font-medium text-destructive">
                    {errors.userQuestions.message}
                </p>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <FormField
                control={form.control}
                name="topicOfInterest"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Topic of Interest</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 'The Krebs Cycle', 'JavaScript Promises'" {...field} />
                    </FormControl>
                    <FormDescription>
                      What specific concept do you want to clarify?
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="learningStyle"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Preferred Learning Style</FormLabel>
                     <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a learning style" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Conceptual">Conceptual (Big Picture)</SelectItem>
                          <SelectItem value="Analogical">Analogical (Real-world comparisons)</SelectItem>
                          <SelectItem value="Practical">Practical (Step-by-step)</SelectItem>
                          <SelectItem value="Visual">Visual (Descriptive imagery)</SelectItem>
                        </SelectContent>
                      </Select>
                    <FormDescription>
                      How do you learn best?
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

             <FormField
                control={form.control}
                name="interests"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Related Interests or Hobbies</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 'Cooking', 'Video Games', 'History'" {...field} />
                    </FormControl>
                    <FormDescription>
                      Help the AI use examples you'll relate to (optional).
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

            <Button type="submit" className="w-full sm:w-auto" disabled={isProcessing}>
               {isProcessing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Clarify
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
