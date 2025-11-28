
export interface InterviewData {
  jobDescription: string;
  cvContent: string;
}

export interface TranscriptionEntry {
    id: number;
    speaker: 'user' | 'model';
    text: string;
}

export interface InterviewFeedback {
  strengths: string[];
  areasForImprovement: string[];
  overallRecommendation: string;
}
