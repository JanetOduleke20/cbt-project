import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DashboardNavbar } from '../dashboard-navbar/dashboard-navbar';
import { UserService } from '../shared/services/user.service';
import { TestHistoryService } from '../shared/services/test-history.service';
import { LeaderboardService } from '../shared/services/leaderboard.service';
import { User, TestHistory } from '../shared/models/user.model';

@Component({
    selector: 'app-dashboard',
    imports: [CommonModule, RouterLink, DashboardNavbar],
    templateUrl: './dashboard.html',
    styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit, OnDestroy {
    currentUser: User | null = null;
    recentTests: TestHistory[] = [];
    allTests: TestHistory[] = [];
    userRank: number | null = null;
    totalScore: number = 0;
    isLoading = true;
    error: string | null = null;
    private loadingTimeout: any;

    constructor(
        private userService: UserService,
        private testHistoryService: TestHistoryService,
        private leaderboardService: LeaderboardService,
        private cdr: ChangeDetectorRef
    ) {
        // Initialize with a default user to ensure content shows

    }

    ngOnInit(): void {

        // Force show content after 1 second for testing
        setTimeout(() => {
            this.isLoading = false;
            this.cdr.detectChanges();
        }, 1000);

        this.loadDashboardData();
    }

    ngOnDestroy(): void {
        if (this.loadingTimeout) {
            clearTimeout(this.loadingTimeout);
        }
    }

    private loadDashboardData(): void {
        this.isLoading = true;
        this.error = null;
        this.cdr.detectChanges();

        // Failsafe: Stop loading after 5 seconds no matter what
        this.loadingTimeout = setTimeout(() => {
            this.isLoading = false;
            this.cdr.detectChanges();
            if (!this.currentUser || this.currentUser.id === 0) {
                this.currentUser = {
                    id: 0,
                    full_name: 'Guest User',
                    email: '',
                    exam_type: ['WAEC'],
                    school_name: '',
                    role: 'user',
                    year_of_birth: 2000,
                    city: 'Ogbomoso',
                    country: 'Nigeria',
                    created_at: new Date().toISOString()
                };
                this.error = 'Using offline mode. Backend connection failed.';
            }
        }, 5000);

        this.userService.getCurrentUser().subscribe({
            next: (user) => {
                this.currentUser = { ...user, exam_type: JSON.parse(user.exam_type) };
                this.isLoading = false;

                if (this.loadingTimeout) {
                    clearTimeout(this.loadingTimeout);
                }

                // Force change detection
                this.cdr.detectChanges();

                this.loadTestHistory();
                // this.loadUserRank();
            },
            error: (err) => {
                console.error('Error loading user data:', err);
                console.error('Error status:', err.status);
                console.error('Error message:', err.message);

                this.isLoading = false;
                console.log('isLoading set to false in error callback');

                if (this.loadingTimeout) {
                    clearTimeout(this.loadingTimeout);
                }

                // Create a guest user so content shows
                this.currentUser = {
                    id: 0,
                    full_name: 'Guest User',
                    email: '',
                    exam_type: ['WAEC'],
                    school_name: '',
                    role: 'user',
                    year_of_birth: 2000,
                    city: 'Ogbomoso',
                    country: 'Nigeria',
                    created_at: new Date().toISOString()
                };

                // Show different messages based on error type
                if (err.status === 0) {
                    this.error = 'Cannot connect to server. Using offline mode.';
                } else if (err.status === 401) {
                    this.error = 'Session expired. Please login again.';
                } else {
                    this.error = 'Failed to load user data. Using offline mode.';
                }

                // Force change detection
                this.cdr.detectChanges();
            }
        });
    }

    private loadTestHistory(): void {
        this.testHistoryService.getUserTestHistory().subscribe({
            next: (response: any) => {
                console.log('Test history response:', response);
                // Backend returns either an array or an object with tests property
                const tests = Array.isArray(response) ? response : (response.tests || []);
                // Parse subjects if they come as JSON strings
                this.allTests = tests.map((test: any) => ({
                    ...test,
                    subjects: typeof test.subjects === 'string' ? JSON.parse(test.subjects) : test.subjects
                }));
                // Keep only 5 most recent for display
                this.recentTests = this.allTests.slice(0, 5);
                // Force change detection
                this.cdr.detectChanges();
            },
            error: (err) => {
                console.error('Error loading test history:', err);
            }
        });
    }

    //   private loadUserRank(): void {
    //     if (this.currentUser) {
    //       this.leaderboardService.getUserRank(this.currentUser.id, this.currentUser.exam_type).subscribe({
    //         next: (data) => {
    //           this.userRank = data.rank;
    //           this.totalScore = data.total_score;
    //           this.isLoading = false;
    //         },
    //         error: (err) => {
    //           console.error('Error loading user rank:', err);
    //           this.isLoading = false;
    //         }
    //       });
    //     }
    //   }

    getInitials(name: string): string {
        return name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .substring(0, 2);
    }

    formatDate(dateString: string): string {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    getScoreColor(percentage: number): string {
        if (percentage >= 80) return 'text-green-600';
        if (percentage >= 60) return 'text-blue-600';
        if (percentage >= 40) return 'text-yellow-600';
        return 'text-red-600';
    }

    getAverageScore(): number {
        if (this.allTests.length === 0) return 0;
        const sum = this.allTests.reduce((acc, test) => acc + (Number(test.percentage) || 0), 0);
        const average = Math.round(sum / this.allTests.length);
        // Ensure average doesn't exceed 100%
        return Math.min(average, 100);
    }
}
