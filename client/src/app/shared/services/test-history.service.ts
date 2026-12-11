import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { TestHistory } from '../models/user.model';

interface TestResultSubmission {
  user_id: number;
  exam_type: string;
  subjects: string[];
  duration_minutes: number;
  total_questions: number;
  questions_answered: number;
  correct_answers: number;
  wrong_answers: number;
  score: number;
  percentage: number;
}

@Injectable({
  providedIn: 'root'
})
export class TestHistoryService {
  private baseUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  getUserTestHistory(userId?: number, limit?: number): Observable<TestHistory[]> {
    let params = new HttpParams();
    if (limit) {
      params = params.set('limit', limit.toString());
    }

    const endpoint = userId 
      ? `${this.baseUrl}/users/${userId}/test-history`
      : `${this.baseUrl}/user/test-history`;

    return this.http.get<TestHistory[]>(endpoint, { params });
  }

  getTestDetails(testId: number): Observable<TestHistory> {
    return this.http.get<TestHistory>(`${this.baseUrl}/tests/${testId}`);
  }

  submitTestResult(testData: TestResultSubmission): Observable<any> {
    return this.http.post(`${this.baseUrl}/test-results`, testData);
  }
}
