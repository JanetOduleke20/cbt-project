import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LeaderboardEntry } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class LeaderboardService {
  private baseUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  getLeaderboard(examType?: string, limit?: number): Observable<LeaderboardEntry[]> {
    let params = new HttpParams();
    if (examType) {
      params = params.set('exam_type', examType);
    }
    if (limit) {
      params = params.set('limit', limit.toString());
    }

    return this.http.get<LeaderboardEntry[]>(`${this.baseUrl}/leaderboard`, { params });
  }

  getUserRank(userId: number, examType: string): Observable<{ rank: number; total_score: number }> {
    return this.http.get<{ rank: number; total_score: number }>(
      `${this.baseUrl}/leaderboard/user/${userId}`,
      { params: { exam_type: examType } }
    );
  }
}
