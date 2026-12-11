export interface User {
  id: number;
  full_name: string;
  email: string;
  role: string;
  school_name?: string;
  year_of_birth: number;
  city: string;
  country: string;
  leaderboard_rank?: string;
  exam_type: any;
  profile_image_url?: string;
  created_at?: string;
}

export interface ScoreGoal {
  id?: number;
  user_id: number;
  exam_type: string;
  subjects: SubjectGoal[];
  total_target_score: number;
  created_at?: string;
}

export interface SubjectGoal {
  name: string;
  target_score: number;
}

export interface TestHistory {
  id?: number;
  user_id: number;
  exam_type: string;
  subjects: string[];
  total_questions: number;
  questions_answered: number;
  correct_answers: number;
  wrong_answers: number;
  score: number;
  percentage: number;
  completed_at: string;
  mode?: 'STANDARD' | 'CUSTOM';
  duration_minutes?: number;
  total_score?: number;
  started_at?: string;
  created_at?: string;
}

export interface LeaderboardEntry {
  id: number;
  full_name: string;
  leaderboard_rank: string;
  avg_score: string;
  total_tests: number;
  exam_type?: 'WAEC' | 'NECO' | 'JAMB';
  school_name?: string;
}

export interface Question {
  id: number;
  exam_type: string;
  subject: string;
  instruction_text?: string;
  instruction_image_url?: string;
  question_text: string;
  question_image_url?: string;
  marks: number;
  options: QuestionOption[];
}

export interface QuestionOption {
  id: number;
  question_id: number;
  option_text: string;
  option_image_url?: string;
  is_correct: boolean;
  explanation?: string;
}

export interface StudyQuestion extends Question {
  correctOption?: QuestionOption;
}

export interface Subject {
  name: string;
  topics?: string[];
}
