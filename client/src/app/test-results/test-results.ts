import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TestHistoryService } from '../shared/services/test-history.service';
import { UserService } from '../shared/services/user.service';
import { NotificationService } from '../shared/services/notification.service';
import { DashboardNavbar } from '../dashboard-navbar/dashboard-navbar';

interface TestResult {
  examType: string;
  subjects: string[];
  durationUsed: number;
  totalQuestions: number;
  questionsAnswered: number;
  correctAnswers: number;
  wrongAnswers: number;
  score: number;
  percentage: number;
  questions: QuestionResult[];
}

interface QuestionResult {
  subject: string;
  question: string;
  userAnswer?: string;
  correctAnswer: string;
  isCorrect: boolean;
  options: { id: string, text: string }[];
}

@Component({
  selector: 'app-test-results',
  standalone: true,
  imports: [CommonModule, DashboardNavbar],
  templateUrl: './test-results.html',
  styleUrl: './test-results.css'
})
export class TestResults implements OnInit {
  testResult = signal<TestResult | null>(null);
  isSubmitting = signal(false);
  showQuestionReview = signal(false);
  currentQuestionIndex = signal(0);
  private testSaveKey = 'test_result_saved';

  constructor(
    private router: Router,
    private testHistoryService: TestHistoryService,
    private userService: UserService,
    private notificationService: NotificationService
  ) {
    const navigation = this.router.getCurrentNavigation();
    const state = navigation?.extras?.state;

    if (state && state['testResult']) {
      this.testResult.set(state['testResult']);
      // Only submit if not already saved in this session
      const alreadySaved = sessionStorage.getItem(this.testSaveKey);
      if (!alreadySaved) {
        this.submitTestToDatabase();
      }
    } else {
      this.router.navigate(['/dashboard']);
    }
  }

  ngOnInit() {
    console.log(this.testResult);
    
    if (!this.testResult()) {
      this.router.navigate(['/dashboard']);
    } else {
      // Fetch user to ensure we have the current user data
      this.userService.getCurrentUser().subscribe({
        next: (user) => {
          // User is now loaded and available
        },
        error: (err) => {
          console.error('Error loading user:', err);
        }
      });
    }
  }

  submitTestToDatabase() {
    this.isSubmitting.set(true);
    const result = this.testResult();
    if (!result) return;

    // Try to get user from service
    let currentUser = this.userService.getUserValue();
    
    // If not available, fetch it from API
    if (!currentUser) {
      this.userService.getCurrentUser().subscribe({
        next: (user) => {
          this.submitWithUser(user, result);
        },
        error: (error) => {
          console.error('Error fetching user:', error);
          this.notificationService.error('Unable to save test result: User not authenticated');
          this.isSubmitting.set(false);
        }
      });
    } else {
      this.submitWithUser(currentUser, result);
    }
  }

  private submitWithUser(user: any, result: TestResult) {
    const testData = {
      user_id: user.id,
      exam_type: result.examType,
      subjects: result.subjects,
      duration_minutes: result.durationUsed,
      total_questions: result.totalQuestions,
      questions_answered: result.questionsAnswered,
      correct_answers: result.correctAnswers,
      wrong_answers: result.wrongAnswers,
      score: result.score,
      percentage: result.percentage
    };

    
    this.testHistoryService.submitTestResult(testData).subscribe({
      next: (response) => {
        this.isSubmitting.set(false);
        // Mark as saved in session storage to prevent duplicate saves
        sessionStorage.setItem(this.testSaveKey, 'true');
        console.log(response);
        
      },
      error: (error) => {
        console.error('Error saving test result:', error);
        this.notificationService.error('Failed to save test result');
        this.isSubmitting.set(false);
      }
    });
  }

  toggleQuestionReview() {
    this.showQuestionReview.update(show => !show);
  }

  viewQuestion(index: number) {
    this.currentQuestionIndex.set(index);
    this.showQuestionReview.set(true);
  }

  nextQuestion() {
    const result = this.testResult();
    if (result && this.currentQuestionIndex() < result.questions.length - 1) {
      this.currentQuestionIndex.update(i => i + 1);
    }
  }

  previousQuestion() {
    if (this.currentQuestionIndex() > 0) {
      this.currentQuestionIndex.update(i => i - 1);
    }
  }

  retakeTest() {
    // Clear the saved flag when leaving
    sessionStorage.removeItem(this.testSaveKey);
    this.router.navigate(['/test-selection']);
  }

  goToDashboard() {
    // Clear the saved flag when leaving
    sessionStorage.removeItem(this.testSaveKey);
    this.router.navigate(['/dashboard']);
  }
}
