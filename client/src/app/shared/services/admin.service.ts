import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface UploadResponse {
  success: boolean;
  message: string;
  questionsCount?: number;
}

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private baseUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) { }

  /**
   * Upload questions via Excel file
   */

  fetchSubjects() {
    return this.http.get(`${this.baseUrl}/subjects`);
  }

  uploadQuestionsFile(
    file: File, 
    examType: string, 
    subject: string,
    year: string
  ): Observable<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('examType', examType);
    formData.append('subject', subject);
    formData.append('year', year);
    return this.http.post<UploadResponse>(
      `${this.baseUrl}/admin/upload-questions`,
      formData
    );
  }

  /**
   * Upload questions via Google Drive link
   */
  uploadQuestionsByLink(
    driveLink: string, 
    examType: string, 
    subject: string,
    year: string
  ): Observable<UploadResponse> {
    const payload = {
      driveLink,
      examType,
      subject,
      year
    };

    return this.http.post<UploadResponse>(
      `${this.baseUrl}/admin/upload-questions`,
      payload
    );
  }

  /**
   * Get uploaded questions statistics (optional, for future use)
   */
  getQuestionsStats(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/admin/questions-stats`);
  }
}
