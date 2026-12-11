import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { DashboardNavbar } from '../dashboard-navbar/dashboard-navbar';
import { AdminService } from '../shared/services/admin.service';
import { QuestionsService } from '../shared/services/questions.service';
import { NotificationService } from '../shared/services/notification.service';
import { forkJoin } from 'rxjs';

interface Subject {
  id: string;
  name: string;
  hasQuestions: boolean;
  questionCount?: number;
}

interface FloatingItem {
  emoji: string;
  top: number;
  left: number;
  size: number; // Size in rem
  delay: number;
}

@Component({
  selector: 'app-study',
  imports: [CommonModule, FormsModule, RouterLink, DashboardNavbar],
  templateUrl: './study.html',
  styleUrl: './study.css',
})
export class Study implements OnInit {
  // Signals for reactive state management
  currentStep = signal<number>(1);
  availableSubjects = signal<Subject[]>([]);
  selectedSubject = signal<string | null>(null);
  questionCount = signal<number>(10);
  customQuestionCount = signal<number | null>(null);
  searchQuery = signal<string>('');
  isLoadingSubjects = signal<boolean>(false);
  isStarting = signal<boolean>(false);

  // Quick select options for question count
  questionCountOptions: number[] = [5, 10, 15, 20, 30, 50];

  // Decorative floating items
  floatingItems: FloatingItem[] = [];

  // Computed signal for filtered subjects
  getFilteredSubjects = computed(() => {
    const query = this.searchQuery().toLowerCase().trim();
    if (!query) {
      return this.availableSubjects();
    }
    return this.availableSubjects().filter(subject =>
      subject.name.toLowerCase().includes(query)
    );
  });

  constructor(
    private router: Router,
    private adminService: AdminService,
    private questionsService: QuestionsService,
    private notificationService: NotificationService
  ) {
    this.generateFloatingItems();
  }

  ngOnInit(): void {
    this.loadSubjects();
  }

  private generateFloatingItems() {
    const studyEmojis = [
      '📚', '📖', '📘', '📗', '📕', '📙', '📓', '📔', '📒', '📑',
      '✏️', '📝', '🖊️', '🖋️', '✍️', '🖍️', '📏', '📐', '📎', '📌',
      '📋', '🗂️', '🗒️', '📜', '📃', '📄', '🧾', '📊', '📈', '📉',
      '🧮', '🔬', '🧪', '⚗️', '🔭', '🧠', '💡', '🎓', '🏫', '🎒',
      '⏰', '🕒', '⌛', '🎯', '🪄', '🪜', '🧑‍🏫', '👩‍🏫', '👨‍🏫', '📅'
    ];

    // Generate 150 floating items with random positions
    for (let i = 0; i < 150; i++) {
      this.floatingItems.push({
        emoji: studyEmojis[Math.floor(Math.random() * studyEmojis.length)],
        top: Math.random() * 100,
        left: Math.random() * 100,
        size: 1.5 + Math.random() * 1, // 1.5rem to 2.5rem
        delay: Math.random() * 6 // 0 to 6 seconds
      });
    }
  }

  private loadSubjects(): void {
    this.isLoadingSubjects.set(true);
    
    // Fetch both subjects and questions in parallel to get question counts
    forkJoin({
      subjects: this.adminService.fetchSubjects(),
      questions: this.questionsService.getQuestions()
    }).subscribe({
      next: (result: any) => {
        let subjects: any[] = [];
        
        // Handle different response formats for subjects
        const subjectsResponse: any = result.subjects;
        if (Array.isArray(subjectsResponse)) {
          subjects = subjectsResponse;
        } else if (subjectsResponse.subjects && Array.isArray(subjectsResponse.subjects)) {
          subjects = subjectsResponse.subjects;
        } else if (subjectsResponse.data && Array.isArray(subjectsResponse.data)) {
          subjects = subjectsResponse.data;
        }

        // Count questions per subject
        const allQuestions = result.questions.questions || [];
        const subjectQuestionCounts = new Map<string, number>();
        
        allQuestions.forEach((question: any) => {
          const subject = question.subject?.toLowerCase();
          
          if (subject) {
            const currentCount = subjectQuestionCounts.get(subject) || 0;
            subjectQuestionCounts.set(subject, currentCount + 1);
          }
        });

        // Convert subjects to the format expected by the component
        const formattedSubjects: Subject[] = subjects.map((subject: any) => {
          const subjectName = subject.subject || subject.subject_name || subject.name || subject.title;
          const questionCount = subjectQuestionCounts.get(subjectName.toLowerCase()) || 0;
          
          return {
            id: subjectName?.toLowerCase().replace(/\s+/g, '_') || '',
            name: subjectName,
            questionCount: questionCount,
            hasQuestions: questionCount > 0
          };
        });
        
        // Sort subjects: those with questions first, then alphabetically
        formattedSubjects.sort((a, b) => {
          if (a.hasQuestions && !b.hasQuestions) return -1;
          if (!a.hasQuestions && b.hasQuestions) return 1;
          return a.name.localeCompare(b.name);
        });
        
        this.availableSubjects.set(formattedSubjects);
        this.isLoadingSubjects.set(false);
      },
      error: (err: any) => {
        console.error('Error loading subjects:', err);
        this.notificationService.error('Failed to load subjects. Please try again.');
        this.isLoadingSubjects.set(false);
      }
    });
  }

  selectSubject(subjectId: string): void {
    const subject = this.availableSubjects().find(s => s.id === subjectId);
    
    // Only allow selection if subject has questions
    if (subject && subject.hasQuestions) {
      // Toggle selection: if clicking the same subject, deselect it
      if (this.selectedSubject() === subjectId) {
        this.selectedSubject.set(null);
      } else {
        this.selectedSubject.set(subjectId);
      }
    }
  }

  getSelectedSubjectData(): Subject | undefined {
    const selectedId = this.selectedSubject();
    if (!selectedId) return undefined;
    return this.availableSubjects().find(s => s.id === selectedId);
  }

  selectQuestionCount(count: number): void {
    this.questionCount.set(count);
    this.customQuestionCount.set(null); // Clear custom input when selecting preset
  }

  setCustomQuestionCount(value: number | null): void {
    this.customQuestionCount.set(value);
    if (value !== null) {
      this.questionCount.set(value);
    }
  }

  nextStep(): void {
    if (this.currentStep() === 1 && this.selectedSubject()) {
      const subject = this.getSelectedSubjectData();
      if (subject && subject.hasQuestions) {
        // Set default question count if it exceeds available questions
        if (this.questionCount() > (subject.questionCount || 0)) {
          this.questionCount.set(Math.min(10, subject.questionCount || 10));
        }
        this.currentStep.set(2);
      }
    }
  }

  previousStep(): void {
    if (this.currentStep() > 1) {
      this.currentStep.set(this.currentStep() - 1);
    }
  }

  startStudying(): void {
    const subject = this.getSelectedSubjectData();
    const count = this.questionCount();
    
    // Validation
    if (!subject) {
      this.notificationService.error('Please select a subject');
      return;
    }
    
    if (!count || count < 1) {
      this.notificationService.error('Please select the number of questions');
      return;
    }
    
    if (count > (subject.questionCount || 0)) {
      this.notificationService.error(`Maximum ${subject.questionCount} questions available for this subject`);
      return;
    }

    this.isStarting.set(true);
    
    // Navigate to study session page with state
    // TODO: Create study-session component to handle the actual studying
    // For now, show success message
    setTimeout(() => {
      this.notificationService.success(`Starting study session with ${count} questions from ${subject.name}`);
      this.isStarting.set(false);
      
      // Navigate with state
      this.router.navigate(['/study-session'], {
        state: {
          subjectId: subject.id,
          subjectName: subject.name,
          questionCount: count
        }
      });
    }, 500);
  }
}
