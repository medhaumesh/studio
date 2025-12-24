'use client';

import { useState } from 'react';
import type { FullAnalysis } from '@/lib/types';
import Header from '@/components/clarifire/header';
import { AnalysisForm } from '@/components/clarifire/analysis-form';
import { AnalysisResultsCard } from '@/components/clarifire/analysis-results-card';
import { FeedbackCard } from '@/components/clarifire/feedback-card';
import { AnalysisSkeleton } from '@/components/clarifire/skeletons';

export default function Home() {
  const [analysisResult, setAnalysisResult] = useState<FullAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formKey, setFormKey] = useState(Date.now());

  const handleAnalysisComplete = (result: FullAnalysis) => {
    setAnalysisResult(result);
    setIsLoading(false);
  };

  const handleAnalysisStart = () => {
    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);
  };

  const handleAnalysisError = (errorMessage: string) => {
    setError(errorMessage);
    setIsLoading(false);
  };

  const handleReset = () => {
    setAnalysisResult(null);
    setError(null);
    setIsLoading(false);
    setFormKey(Date.now()); // Remount the form to clear its state
  };

  return (
    <div className="flex flex-col items-center min-h-screen p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-4xl mx-auto">
        <Header />
        <main className="mt-8 space-y-8">
          <AnalysisForm
            key={formKey}
            onAnalysisStart={handleAnalysisStart}
            onAnalysisComplete={handleAnalysisComplete}
            onAnalysisError={handleAnalysisError}
            isProcessing={isLoading}
          />

          {isLoading && <AnalysisSkeleton />}

          {error && (
            <div className="text-center p-4 rounded-md border border-destructive/50 bg-destructive/10 text-destructive fade-in">
              <p className="font-semibold">An error occurred:</p>
              <p className="mt-1 text-sm">{error}</p>
            </div>
          )}

          {analysisResult && (
            <div className="space-y-8 fade-in">
              <AnalysisResultsCard
                understandingLevel={analysisResult.understandingLevel}
                knowledgeGaps={analysisResult.knowledgeGaps}
              />
              <FeedbackCard analysisResult={analysisResult} onReset={handleReset} />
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
