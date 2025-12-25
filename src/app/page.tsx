'use client';

import { useState } from 'react';
import type { FullAnalysis, AnalysisResult, ExplanationResult, AnalysisFormData } from '@/lib/types';
import Header from '@/components/clarifire/header';
import { AnalysisForm } from '@/components/clarifire/analysis-form';
import { KnowledgeCheckCard } from '@/components/clarifire/knowledge-check-card';
import { ExplanationCard } from '@/components/clarifire/explanation-card';
import { AnalysisSkeleton } from '@/components/clarifire/skeletons';

export default function Home() {
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [explanationResult, setExplanationResult] = useState<ExplanationResult | null>(null);
  const [formData, setFormData] = useState<AnalysisFormData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formKey, setFormKey] = useState(Date.now());

  const handleAnalysisStart = (data: AnalysisFormData) => {
    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);
    setExplanationResult(null);
    setFormData(data);
  };
  
  const handleAnalysisComplete = (result: AnalysisResult) => {
    setAnalysisResult(result);
    setIsLoading(false);
  };

  const handleAnalysisError = (errorMessage: string) => {
    setError(errorMessage);
    setIsLoading(false);
  };

  const handleExplanationComplete = (result: ExplanationResult) => {
    setExplanationResult(result);
  }

  const handleReset = () => {
    setAnalysisResult(null);
    setExplanationResult(null);
    setFormData(null);
    setError(null);
    setIsLoading(false);
    setFormKey(Date.now()); // Remount the form to clear its state
  };

  const fullAnalysis: FullAnalysis | null = (formData && analysisResult && explanationResult) ? {
    ...formData,
    ...analysisResult,
    ...explanationResult,
    knowledgeGaps: '', // This is now handled by questions
    topic: formData.topicOfInterest,
  } : null;

  return (
    <div className="flex flex-col items-center min-h-screen p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-4xl mx-auto">
        <Header />
        <main className="mt-8 space-y-8">
          {!analysisResult && !explanationResult && (
             <AnalysisForm
              key={formKey}
              onAnalysisStart={handleAnalysisStart}
              onAnalysisComplete={handleAnalysisComplete}
              onAnalysisError={handleAnalysisError}
              isProcessing={isLoading}
            />
          )}

          {isLoading && <AnalysisSkeleton />}

          {error && (
            <div className="text-center p-4 rounded-md border border-destructive/50 bg-destructive/10 text-destructive fade-in">
              <p className="font-semibold">An error occurred:</p>
              <p className="mt-1 text-sm">{error}</p>
            </div>
          )}

          {analysisResult && !explanationResult && formData && (
            <KnowledgeCheckCard 
              analysisResult={analysisResult} 
              formData={formData}
              onExplanationComplete={handleExplanationComplete}
              onExplanationError={handleAnalysisError}
            />
          )}

          {fullAnalysis && (
            <div className="space-y-8 fade-in">
              <ExplanationCard analysisResult={fullAnalysis} onReset={handleReset} />
            </div>
          )}

        </main>
      </div>
      <footer className="w-full max-w-4xl mx-auto py-8 mt-16 text-center text-muted-foreground text-sm">
        <p>
          Powered by AI. Built with Next.js and Firebase.
        </p>
      </footer>
    </div>
  );
}
