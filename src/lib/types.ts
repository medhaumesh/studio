export type AnalysisFormData = {
  studyMaterial: string;
  topicOfInterest: string;
  learningStyle: string;
  interests: string;
};

export type AnalysisResult = {
  understandingLevel: string;
  knowledgeGaps: string;
};

export type ExplanationResult = {
  explanation: string;
};

export type FullAnalysis = AnalysisResult & ExplanationResult & { topic: string; learningStyle: string; };

export type FeedbackFormData = {
  feedback: string;
};

export type RevisedExplanationResult = {
  revisedExplanation: string;
};
