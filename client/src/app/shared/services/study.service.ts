import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Question, Subject } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class StudyService {
  private baseUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  getSubjects(examType: string): Observable<Subject[]> {
    return this.http.get<Subject[]>(`${this.baseUrl}/subjects`, {
      params: { exam_type: examType }
    });
  }

  getStudyQuestions(
    examType: string,
    subject: string,
    topic?: string,
    year?: number
  ): Observable<Question[]> {
    let params = new HttpParams()
      .set('exam_type', examType)
      .set('subject', subject)
      .set('randomize', 'true');

    if (topic) {
      params = params.set('topic', topic);
    }
    if (year) {
      params = params.set('year', year.toString());
    }

    return this.http.get<Question[]>(`${this.baseUrl}/questions/study`, { params }).pipe(
      map(questions => this.shuffleArray(questions))
    );
  }

  private shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  getTopics(examType: string, subject: string): Observable<string[]> {
    return this.http.get<string[]>(`${this.baseUrl}/topics`, {
      params: { exam_type: examType, subject: subject }
    });
  }
}
