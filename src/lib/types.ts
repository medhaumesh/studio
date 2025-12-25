export type Question = {
    question: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
};

export type AnalysisFormData = {
  studyMaterial?: string;
  userQuestions?: string;
  topicOfInterest: string;
  learningStyle: string;
  interests: string;
};

export type AnalysisResult = {
  questions: Question[];
};

export type ExplanationResult = {
  explanation: string;
  understandingLevel: string;
};

export type FullAnalysis = AnalysisFormData & AnalysisResult & ExplanationResult & { topic: string; };

export type FeedbackFormData = {
  feedback: string;
};

export type RevisedExplanationResult = {
  revisedExplanation: string;
};
