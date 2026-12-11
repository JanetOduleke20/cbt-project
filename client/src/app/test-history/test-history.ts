import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DashboardNavbar } from '../dashboard-navbar/dashboard-navbar';
import { TestHistoryService } from '../shared/services/test-history.service';
import { TestHistory } from '../shared/models/user.model';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-test-history',
  imports: [CommonModule, FormsModule, RouterLink, DashboardNavbar],
  templateUrl: './test-history.html',
  styleUrl: './test-history.css',
})
export class TestHistoryComponent implements OnInit {
  testHistory: TestHistory[] = [];
  allTestHistory: TestHistory[] = [];
  isLoading = signal(true)
  error: string | null = null;
  
  // Filters
  filterMode: 'ALL' | 'JAMB' | 'WAEC' | 'NECO' = 'ALL';
  sortBy: 'date' | 'score' = 'date';

  constructor(private testHistoryService: TestHistoryService) {}

  ngOnInit(): void {
    this.loadTestHistory();
  }

  private loadTestHistory(): void {
    this.isLoading.set(true);
    this.error = null;

    this.testHistoryService.getUserTestHistory()
      .pipe(
        finalize(() => {
          this.isLoading.set(false);
        })
      )
      .subscribe({
        next: (response: any) => {
          // Backend returns either an array or an object with tests property
          const tests = Array.isArray(response) ? response : (response.tests || []);
          // Parse subjects if they come as JSON strings
          this.allTestHistory = tests.map((test: any) => ({
            ...test,
            subjects: typeof test.subjects === 'string' ? JSON.parse(test.subjects) : test.subjects
          }));
          this.applyFilters();
        },
        error: (err) => {
          console.error('Error loading test history:', err);
          this.error = 'Failed to load test history. Please try again.';
        }
      });
  }

  applyFilters(): void {
    let filtered = [...this.allTestHistory];

    // Filter by exam type
    if (this.filterMode !== 'ALL') {
      filtered = filtered.filter(test => test.exam_type === this.filterMode);
    }

    // Sort
    if (this.sortBy === 'date') {
      filtered.sort((a, b) => new Date(b.completed_at).getTime() - new Date(a.completed_at).getTime());
    } else {
      filtered.sort((a, b) => (b.percentage || 0) - (a.percentage || 0));
    }

    this.testHistory = filtered;
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getScoreColor(percentage: number): string {
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-blue-600';
    if (percentage >= 40) return 'text-yellow-600';
    return 'text-red-600';
  }

  getScoreBgColor(percentage: number): string {
    if (percentage >= 80) return 'bg-green-100 border-green-300';
    if (percentage >= 60) return 'bg-blue-100 border-blue-300';
    if (percentage >= 40) return 'bg-yellow-100 border-yellow-300';
    return 'bg-red-100 border-red-300';
  }

  getTotalTests(): number {
    return this.allTestHistory.length;
  }

  getHighestScore(): number {
    if (this.allTestHistory.length === 0) return 0;
    return Math.max(...this.allTestHistory.map(test => test.percentage || 0));
  }

  getPerformanceTrend(): string {
    if (this.allTestHistory.length < 2) return 'neutral';
    
    // Sort by date first to get chronological order
    const sorted = [...this.allTestHistory].sort((a, b) => 
      new Date(b.completed_at).getTime() - new Date(a.completed_at).getTime()
    );
    
    const recent = sorted.slice(0, 3);
    const older = sorted.slice(3, 6);
    
    if (older.length === 0) return 'neutral';
    
    const recentAvg = recent.reduce((acc, t) => acc + (t.percentage || 0), 0) / recent.length;
    const olderAvg = older.reduce((acc, t) => acc + (t.percentage || 0), 0) / older.length;
    
    if (recentAvg > olderAvg + 5) return 'improving';
    if (recentAvg < olderAvg - 5) return 'declining';
    return 'stable';
  }

  getAverageScore(): number {
    if (this.allTestHistory.length === 0) return 0;
    const sum = this.allTestHistory.reduce((acc, test) => acc + (Number(test.percentage) || 0), 0);
    const average = Math.round(sum / this.allTestHistory.length);
    // Ensure average doesn't exceed 100%
    return Math.min(average, 100);
  }
}
