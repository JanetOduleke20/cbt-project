import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DashboardNavbar } from '../dashboard-navbar/dashboard-navbar';
import { LeaderboardService } from '../shared/services/leaderboard.service';
import { UserService } from '../shared/services/user.service';
import { LeaderboardEntry } from '../shared/models/user.model';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-leaderboard',
  imports: [CommonModule, FormsModule, RouterLink, DashboardNavbar],
  templateUrl: './leaderboard.html',
  styleUrl: './leaderboard.css',
})
export class LeaderboardComponent implements OnInit {
  leaderboard: LeaderboardEntry[] = [];
  selectedExamType: string = '';
  currentUserId: number | null = null;
  isLoading = true;
  error: string | null = null;

  examTypes = ['JAMB', 'WAEC', 'NECO'];

  constructor(
    private leaderboardService: LeaderboardService,
    private userService: UserService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const user = this.userService.getUserValue();
    if (user) {
      this.currentUserId = user.id;
      this.selectedExamType = user.exam_type;
    }
    this.loadLeaderboard();
  }

  loadLeaderboard(): void {
    this.isLoading = true;
    this.error = null;

    this.leaderboardService.getLeaderboard(this.selectedExamType || undefined)
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (data:any) => {
          this.leaderboard = data.leaderboard;
          // Sort by rank (ascending) or by score (descending) if ranks are equal
          this.leaderboard.sort((a, b) => {
            const rankA = this.getRank(a);
            const rankB = this.getRank(b);
            if (rankA !== rankB) {
              return rankA - rankB; // Sort by rank ascending
            }
            // If ranks are equal, sort by score descending
            return this.getScore(b) - this.getScore(a);
          });
        },
        error: (err) => {
          console.error('Error loading leaderboard:', err);
          this.error = 'Failed to load leaderboard. Please try again.';
        }
      });
  }

  onExamTypeChange(): void {
    this.loadLeaderboard();
  }

  isCurrentUser(entry: LeaderboardEntry): boolean {
    return entry.id === this.currentUserId;
  }

  getRank(entry: LeaderboardEntry): number {
    return parseInt(entry.leaderboard_rank) || 0;
  }

  getScore(entry: LeaderboardEntry): number {
    const score = parseFloat(entry.avg_score) || 0;
    // If the score seems to be a sum rather than an average (> 100), 
    // it needs to be fixed on the backend, but cap it at 100 for display
    return Math.min(score, 100);
  }

  getRankBadgeColor(rank: number): string {
    if (rank === 1) return 'from-yellow-400 to-yellow-600';
    if (rank === 2) return 'from-gray-300 to-gray-500';
    if (rank === 3) return 'from-orange-400 to-orange-600';
    return 'from-indigo-500 to-purple-600';
  }

  getRankIcon(rank: number): string {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return '🏅';
  }

  getInitials(name: string): string {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  }

  getUserPosition(): number {
    return this.leaderboard.findIndex(entry => entry.id === this.currentUserId) + 1;
  }

  getTopPerformers(): LeaderboardEntry[] {    
    return this.leaderboard.slice(0, 3);
  }
}
