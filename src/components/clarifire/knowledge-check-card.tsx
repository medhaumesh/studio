'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { getPersonalizedExplanation } from '@/app/actions';
import type { AnalysisResult, ExplanationResult, AnalysisFormData, Question } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';

interface KnowledgeCheckCardProps {
    analysisResult: AnalysisResult;
    formData: AnalysisFormData;
    onExplanationComplete: (result: ExplanationResult) => void;
    onExplanationError: (error: string) => void;
}

type AnswerState = 'unanswered' | 'correct' | 'incorrect';

export function KnowledgeCheckCard({ analysisResult, formData, onExplanationComplete, onExplanationError }: KnowledgeCheckCardProps) {
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [selectedAnswers, setSelectedAnswers] = useState<(string | null)[]>(new Array(analysisResult.questions.length).fill(null));
    const [answerStates, setAnswerStates] = useState<AnswerState[]>(new Array(analysisResult.questions.length).fill('unanswered'));
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const currentQuestion = analysisResult.questions[currentQuestionIndex];

    const handleAnswerSelect = (value: string) => {
        if (isSubmitted) return;
        const newSelectedAnswers = [...selectedAnswers];
        newSelectedAnswers[currentQuestionIndex] = value;
        setSelectedAnswers(newSelectedAnswers);
    };

    const handleNext = () => {
        if (isSubmitted) {
             const newAnswerStates = [...answerStates];
             const isCorrect = selectedAnswers[currentQuestionIndex] === currentQuestion.correctAnswer;
             newAnswerStates[currentQuestionIndex] = isCorrect ? 'correct' : 'incorrect';
             setAnswerStates(newAnswerStates);
        }
        if (currentQuestionIndex < analysisResult.questions.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
        } else {
            handleSubmit();
        }
    };
    
    const handleSubmit = async () => {
        setIsSubmitted(true);
        setIsSubmitting(true);
        const correctAnswers = selectedAnswers.filter((answer, index) => answer === analysisResult.questions[index].correctAnswer).length;

        const result = await getPersonalizedExplanation({
            topic: formData.topicOfInterest,
            learningStyle: formData.learningStyle,
            interests: formData.interests,
            correctAnswers: correctAnswers,
            totalQuestions: analysisResult.questions.length,
        });
        
        setIsSubmitting(false);
        if (result.error || !result.data) {
            onExplanationError(result.error || 'Failed to get your explanation.');
        } else {
            onExplanationComplete(result.data);
        }
    };

    const isLastQuestion = currentQuestionIndex === analysisResult.questions.length - 1;

    return (
        <Card>
            <CardHeader>
                <CardTitle>Knowledge Check</CardTitle>
                <CardDescription>Answer these questions to gauge your understanding.</CardDescription>
            </CardHeader>
            <CardContent>
                <div>
                    <p className="font-semibold mb-4">{currentQuestionIndex + 1}. {currentQuestion.question}</p>
                    <RadioGroup
                        value={selectedAnswers[currentQuestionIndex] || ''}
                        onValueChange={handleAnswerSelect}
                        disabled={answerStates[currentQuestionIndex] !== 'unanswered'}
                    >
                        {currentQuestion.options.map((option, i) => (
                            <div key={i} className="flex items-center space-x-2">
                                <RadioGroupItem value={option} id={`q${currentQuestionIndex}-option${i}`} />
                                <Label htmlFor={`q${currentQuestionIndex}-option${i}`}
                                 className={cn(
                                     "cursor-pointer",
                                     answerStates[currentQuestionIndex] !== 'unanswered' && option === currentQuestion.correctAnswer && "text-green-500",
                                     answerStates[currentQuestionIndex] === 'incorrect' && selectedAnswers[currentQuestionIndex] === option && "text-red-500"
                                 )}
                                >{option}</Label>
                            </div>
                        ))}
                    </RadioGroup>
                    {answerStates[currentQuestionIndex] !== 'unanswered' && (
                        <Alert className="mt-4" variant={answerStates[currentQuestionIndex] === 'correct' ? 'default' : 'destructive'}>
                           <AlertTitle>{answerStates[currentQuestionIndex] === 'correct' ? 'Correct!' : 'Incorrect'}</AlertTitle>
                           <AlertDescription>{currentQuestion.explanation}</AlertDescription>
                        </Alert>
                    )}
                </div>
            </CardContent>
            <CardFooter>
                 {
                    !isSubmitted ? (
                        <Button onClick={handleNext} disabled={!selectedAnswers[currentQuestionIndex]}>
                            {isLastQuestion ? 'Submit' : 'Next Question'}
                        </Button>
                    ) : (
                         <Button onClick={handleSubmit} disabled={isSubmitting}>
                           {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Get Explanation" }
                        </Button>
                    )
                 }

            </CardFooter>
        </Card>
    )
}
