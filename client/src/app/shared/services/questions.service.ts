import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Question } from '../models/user.model';

export interface QuestionFilters {
  examType?: string;
  subject?: string;
  topic?: string;
  year?: number;
  limit?: number;
  offset?: number;
}

export interface QuestionResponse {
  questions: Question[];
  total: number;
  page: number;
  totalPages: number;
}

export interface CreateQuestionDto {
  exam_type: string;
  subject: string;
  instruction_text?: string;
  instruction_image_url?: string;
  question_text: string;
  question_image_url?: string;
  marks: number;
  options: {
    option_text: string;
    option_image_url?: string;
    is_correct: boolean;
    explanation?: string;
  }[];
}

export interface UpdateQuestionDto {
  exam_type?: string;
  subject?: string;
  instruction_text?: string;
  instruction_image_url?: string;
  question_text?: string;
  question_image_url?: string;
  marks?: number;
  options?: {
    id?: number;
    option_text: string;
    option_image_url?: string;
    is_correct: boolean;
    explanation?: string;
  }[];
}

@Injectable({
  providedIn: 'root'
})
export class QuestionsService {
  private baseUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) { }

  /**
   * Get all questions with optional filters
   */
  getQuestions(filters?: QuestionFilters): Observable<QuestionResponse> {
    let params = new HttpParams();

    if (filters) {
      if (filters.examType) params = params.set('exam_type', filters.examType);
      if (filters.subject) params = params.set('subject', filters.subject);
      if (filters.topic) params = params.set('topic', filters.topic);
      if (filters.year) params = params.set('year', filters.year.toString());
      if (filters.limit) params = params.set('limit', filters.limit.toString());
      if (filters.offset) params = params.set('offset', filters.offset.toString());
    } else {
      // When no filters, set a high limit to get all questions
      params = params.set('limit', '10000');
    }

    return this.http.get<QuestionResponse>(`${this.baseUrl}/questions`, { params });
  }

  /**
   * Get a single question by ID
   */
  getQuestionById(id: number): Observable<Question> {
    return this.http.get<Question>(`${this.baseUrl}/questions/${id}`);
  }

  /**
   * Create a new question
   */
  createQuestion(questionData: CreateQuestionDto): Observable<Question> {
    return this.http.post<Question>(`${this.baseUrl}/questions`, questionData);
  }

  /**
   * Update an existing question
   */
  updateQuestion(id: number, questionData: UpdateQuestionDto): Observable<Question> {
    return this.http.put<Question>(`${this.baseUrl}/questions/${id}`, questionData);
  }

  /**
   * Delete a question
   */
  deleteQuestion(id: number): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.baseUrl}/questions/${id}`);
  }

  /**
   * Get questions by subject
   */
  getQuestionsBySubject(examType: string, subject: string): Observable<Question[]> {
    const params = new HttpParams()
      .set('exam_type', examType)
      .set('subject', subject);

    return this.http.get<Question[]>(`${this.baseUrl}/questions/by-subject`, { params });
  }

  /**
   * Get questions by exam type
   */
  getQuestionsByExamType(examType: string): Observable<Question[]> {
    return this.http.get<Question[]>(`${this.baseUrl}/questions/by-exam-type/${examType}`);
  }

  /**
   * Search questions by text
   */
  searchQuestions(searchTerm: string, filters?: QuestionFilters): Observable<Question[]> {
    let params = new HttpParams().set('q', searchTerm);

    if (filters) {
      if (filters.examType) params = params.set('exam_type', filters.examType);
      if (filters.subject) params = params.set('subject', filters.subject);
      if (filters.limit) params = params.set('limit', filters.limit.toString());
    }

    return this.http.get<Question[]>(`${this.baseUrl}/questions/search`, { params });
  }

  /**
   * Get random questions for practice
   */
  getRandomQuestions(
    examType: string,
    subject: string,
    count: number
  ): Observable<Question[]> {
    const params = new HttpParams()
      .set('exam_type', examType)
      .set('subject', subject)
      .set('count', count.toString());

    return this.http.get<Question[]>(`${this.baseUrl}/questions/random`, { params });
  }

  /**
   * Get question statistics
   */
  getQuestionStats(examType?: string): Observable<any> {
    const params = examType 
      ? new HttpParams().set('exam_type', examType)
      : new HttpParams();

    return this.http.get<any>(`${this.baseUrl}/questions/stats`, { params });
  }

  /**
   * Bulk delete questions
   */
  bulkDeleteQuestions(questionIds: number[]): Observable<{ success: boolean; message: string; deletedCount: number }> {
    return this.http.post<{ success: boolean; message: string; deletedCount: number }>(
      `${this.baseUrl}/questions/bulk-delete`,
      { questionIds }
    );
  }

  /**
   * Get subjects with question count
   */
  getSubjectsWithCount(examType: string): Observable<{ subject: string; count: number }[]> {
    const params = new HttpParams().set('exam_type', examType);
    return this.http.get<{ subject: string; count: number }[]>(
      `${this.baseUrl}/questions/subjects-count`,
      { params }
    );
  }

  /**
   * Validate question data before upload
   */
  validateQuestionData(questionData: CreateQuestionDto): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!questionData.exam_type || questionData.exam_type.trim() === '') {
      errors.push('Exam type is required');
    }

    if (!questionData.subject || questionData.subject.trim() === '') {
      errors.push('Subject is required');
    }

    if (!questionData.question_text || questionData.question_text.trim() === '') {
      errors.push('Question text is required');
    }

    if (!questionData.options || questionData.options.length < 2) {
      errors.push('At least 2 options are required');
    }

    if (questionData.options) {
      const correctOptions = questionData.options.filter(opt => opt.is_correct);
      if (correctOptions.length === 0) {
        errors.push('At least one correct option is required');
      }

      const emptyOptions = questionData.options.filter(opt => !opt.option_text || opt.option_text.trim() === '');
      if (emptyOptions.length > 0) {
        errors.push('All options must have text');
      }
    }

    if (questionData.marks && questionData.marks <= 0) {
      errors.push('Marks must be greater than 0');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
}
