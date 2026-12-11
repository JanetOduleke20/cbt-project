import { Component, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { QuestionsService } from '../shared/services/questions.service';
import { NotificationService } from '../shared/services/notification.service';

@Component({
  selector: 'app-jamb-test',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './jamb-test.html',
  styleUrl: './jamb-test.css'
})
export class JambTest implements OnInit, OnDestroy {
  currentSubjectIndex = signal(0);
  currentQuestionInSubject = signal(0);
  selectedAnswers = signal<{ [key: string]: string }>({});
  timeRemaining = signal(7200);
  initialTime = 7200; // Store initial time for duration calculation
  isPaused = signal(false);
  showExitModal = signal(false);
  selectedSubjects: string[] = [];
  customDuration = 0;
  isLoadingQuestions = signal(false);
  
  private timerInterval: any;
  private readonly STORAGE_KEY = 'jamb_test_state';

  questionsBySubject: { [subject: string]: any[] } = {};

  constructor(
    private router: Router,
    private questionsService: QuestionsService,
    private notificationService: NotificationService
  ) {
    // Try to restore from saved state first
    const savedState = this.loadState();
    
    if (savedState) {
      // Restore from saved state
      this.selectedSubjects = savedState.selectedSubjects;
      this.customDuration = savedState.customDuration;
      this.initialTime = savedState.initialTime;
      this.timeRemaining.set(savedState.timeRemaining);
      this.currentSubjectIndex.set(savedState.currentSubjectIndex);
      this.currentQuestionInSubject.set(savedState.currentQuestionInSubject);
      this.selectedAnswers.set(savedState.selectedAnswers);
      this.questionsBySubject = savedState.questionsBySubject;
    } else {
      // Initialize from navigation state
      const navigation = this.router.getCurrentNavigation();
      const state = navigation?.extras?.state;
      
      if (state) {
        this.selectedSubjects = state['subjects'] || [];
        this.customDuration = state['duration'] || 120;
        this.initialTime = this.customDuration * 60;
        this.timeRemaining.set(this.initialTime);
      } else {
        // No state at all - redirect to test selection
        this.router.navigate(['/test-selection']);
      }
    }
  }

  ngOnInit() {
    const savedState = this.loadState();
    if (savedState && savedState.questionsBySubject && Object.keys(savedState.questionsBySubject).length > 0) {
      // Already have questions, just start the timer
      this.startTimer();
    } else {
      // Load questions for the first time
      this.loadQuestions();
    }
  }

  loadQuestions() {
    this.isLoadingQuestions.set(true);
    
    // Calculate how many questions to fetch based on duration and subjects
    const totalQuestions = this.calculateTotalQuestions();
    

    // Fetch all questions without filters and filter on frontend
    this.questionsService.getQuestions().subscribe({
      next: (response) => {
        const allQuestions = response.questions || [];
        
        // Filter questions by exam type (JAMB) and selected subjects
        const filteredQuestions = allQuestions.filter(q => 
          this.selectedSubjects.some(subject => 
            q.subject?.toLowerCase() === subject.toLowerCase()
          )
        );
        
        
        // Distribute questions across subjects (grouped by subject)
        this.questionsBySubject = this.distributeQuestionsBySubject(filteredQuestions, totalQuestions);
        
        
        this.isLoadingQuestions.set(false);
        this.saveState();
        this.startTimer();
        
        if (this.getTotalQuestions() === 0) {
          this.notificationService.error('No questions available for the selected subjects');
        }
      },
      error: (error) => {
        console.error('Error loading questions:', error);
        this.notificationService.error('Failed to load questions');
        this.isLoadingQuestions.set(false);
      }
    });
  }

  calculateTotalQuestions(): number {
    const durationMinutes = this.customDuration;
    let totalMinutesAvailable = 0;
    
    // console.log('=== calculateTotalQuestions Debug ===');
    // console.log('selectedSubjects:', this.selectedSubjects);
    // console.log('Type:', typeof this.selectedSubjects);
    // console.log('Is Array?:', Array.isArray(this.selectedSubjects));
    // console.log('Length:', this.selectedSubjects.length);
    
    this.selectedSubjects.forEach(subject => {
      const subjectLower = subject.toLowerCase();
      // Math and English take 1.8 minutes per question
      if (subjectLower.includes('math') || subjectLower.includes('english')) {
        totalMinutesAvailable += durationMinutes / 1.8;
      } else {
        // Other subjects take 1 minute per question
        totalMinutesAvailable += durationMinutes;
      }
    });
    
    return Math.floor(totalMinutesAvailable / this.selectedSubjects.length);
  }

  distributeQuestionsBySubject(allQuestions: any[], totalQuestions: number): { [subject: string]: any[] } {
    const questionsPerSubject = Math.floor(totalQuestions / this.selectedSubjects.length);
    const questionsBySubject: { [subject: string]: any[] } = {};
    
    this.selectedSubjects.forEach(subject => {
      const subjectQuestions = allQuestions.filter(q => 
        q.subject?.toLowerCase() === subject.toLowerCase()
      );
      
      // Shuffle and take the required number for this subject
      const shuffled = this.shuffleArray([...subjectQuestions]);
      const selected = shuffled.slice(0, questionsPerSubject);
      questionsBySubject[subject] = selected;
    });
    
    return questionsBySubject;
  }

  shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  getOverallProgress(): number {
    // Calculate how many questions have been answered across all subjects
    let questionsAnswered = 0;
    let totalQuestionsSoFar = 0;
    
    // Count all questions up to and including current subject
    for (let i = 0; i <= this.currentSubjectIndex(); i++) {
      const subject = this.selectedSubjects[i];
      const subjectQuestions = this.questionsBySubject[subject] || [];
      
      if (i < this.currentSubjectIndex()) {
        // For previous subjects, count all questions
        totalQuestionsSoFar += subjectQuestions.length;
      } else {
        // For current subject, count up to current question + 1
        totalQuestionsSoFar += this.currentQuestionInSubject() + 1;
      }
    }
    
    const totalQuestions = this.getTotalQuestions();
    return (totalQuestionsSoFar / totalQuestions) * 100;
  }

  isQuestionAnswered(subject: string, questionIndex: number): boolean {
    const key = `${subject}_${questionIndex}`;
    return this.selectedAnswers()[key] !== undefined;
  }

  goToQuestionInSubject(subjectIndex: number, questionIndex: number) {
    this.currentSubjectIndex.set(subjectIndex);
    this.currentQuestionInSubject.set(questionIndex);
  }

  goBackToSelection() {
    this.router.navigate(['/test-selection']);
  }

  ngOnDestroy() {
    this.stopTimer();
  }

  startTimer() {
    this.timerInterval = setInterval(() => {
      if (!this.isPaused() && this.timeRemaining() > 0) {
        this.timeRemaining.update(time => time - 1);
        this.saveState(); // Save state every second
        if (this.timeRemaining() === 0) {
          this.submitTest();
        }
      }
    }, 1000);
  }

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
  }

  formatTime(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  getOptions(question: any): { id: string, text: string }[] {
    const options: { id: string, text: string }[] = [];
    
    if (question.option_a) options.push({ id: 'a', text: question.option_a });
    if (question.option_b) options.push({ id: 'b', text: question.option_b });
    if (question.option_c) options.push({ id: 'c', text: question.option_c });
    if (question.option_d) options.push({ id: 'd', text: question.option_d });
    
    return options;
  }

  getCurrentSubject(): string {
    return this.selectedSubjects[this.currentSubjectIndex()];
  }

  getCurrentSubjectQuestions(): any[] {
    return this.questionsBySubject[this.getCurrentSubject()] || [];
  }

  getCurrentQuestion(): any {
    return this.getCurrentSubjectQuestions()[this.currentQuestionInSubject()];
  }

  getQuestionKey(): string {
    return `${this.getCurrentSubject()}_${this.currentQuestionInSubject()}`;
  }

  getTotalQuestions(): number {
    return Object.values(this.questionsBySubject).reduce((sum, questions) => sum + questions.length, 0);
  }

  getSubjectQuestionCount(subject: string): number {
    return this.questionsBySubject[subject]?.length || 0;
  }

  selectAnswer(optionId: string) {
    const key = this.getQuestionKey();
    this.selectedAnswers.update(answers => ({
      ...answers,
      [key]: optionId
    }));
    this.saveState();
  }

  getCurrentAnswer(): string | undefined {
    return this.selectedAnswers()[this.getQuestionKey()];
  }

  nextQuestion() {
    const currentSubjectQuestions = this.getCurrentSubjectQuestions();
    if (this.currentQuestionInSubject() < currentSubjectQuestions.length - 1) {
      this.currentQuestionInSubject.update(q => q + 1);
    } else if (this.currentSubjectIndex() < this.selectedSubjects.length - 1) {
      // Move to next subject
      this.currentSubjectIndex.update(s => s + 1);
      this.currentQuestionInSubject.set(0);
    }
    this.saveState();
  }

  previousQuestion() {
    if (this.currentQuestionInSubject() > 0) {
      this.currentQuestionInSubject.update(q => q - 1);
    } else if (this.currentSubjectIndex() > 0) {
      // Move to previous subject
      this.currentSubjectIndex.update(s => s - 1);
      const prevSubjectQuestions = this.getCurrentSubjectQuestions();
      this.currentQuestionInSubject.set(prevSubjectQuestions.length - 1);
    }
    this.saveState();
  }

  switchToSubject(subjectIndex: number) {
    this.currentSubjectIndex.set(subjectIndex);
    this.currentQuestionInSubject.set(0);
    this.saveState();
  }

  isLastQuestion(): boolean {
    return this.currentSubjectIndex() === this.selectedSubjects.length - 1 &&
           this.currentQuestionInSubject() === this.getCurrentSubjectQuestions().length - 1;
  }

  isFirstQuestion(): boolean {
    return this.currentSubjectIndex() === 0 && this.currentQuestionInSubject() === 0;
  }

  getAnsweredCount(): number {
    return Object.keys(this.selectedAnswers()).length;
  }

  submitTest() {
    this.stopTimer();
    this.clearState();
    const score = this.calculateScore();
    const totalQuestions = this.getTotalQuestions();
    const questionsAnswered = Object.keys(this.selectedAnswers()).length;
    // Calculate percentage and ensure it's between 0 and 100
    const rawPercentage = totalQuestions > 0 ? (score / totalQuestions) * 100 : 0;
    const percentage = Math.min(100, Math.max(0, Math.round(rawPercentage)));
    
    // Prepare detailed question results
    const questionResults: any[] = [];
    this.selectedSubjects.forEach(subject => {
      const subjectQuestions = this.questionsBySubject[subject] || [];
      subjectQuestions.forEach((question, questionIndex) => {
        const key = `${subject}_${questionIndex}`;
        const userAnswer = this.selectedAnswers()[key];
        const correctAnswer = question.answer?.toLowerCase();
        
        questionResults.push({
          subject: subject,
          question: question.question,
          userAnswer: userAnswer || undefined,
          correctAnswer: correctAnswer,
          isCorrect: userAnswer?.toLowerCase() === correctAnswer,
          options: [
            { id: 'a', text: question.option_a },
            { id: 'b', text: question.option_b },
            { id: 'c', text: question.option_c },
            { id: 'd', text: question.option_d }
          ]
        });
      });
    });

    const testResult = {
      examType: 'JAMB',
      subjects: this.selectedSubjects,
      durationUsed: Math.round((this.initialTime - this.timeRemaining()) / 60),
      totalQuestions: totalQuestions,
      questionsAnswered: questionsAnswered,
      correctAnswers: score,
      wrongAnswers: questionsAnswered - score,
      score: score,
      percentage: percentage,
      questions: questionResults
    };

    this.router.navigate(['/test-results'], { state: { testResult } });
  }

  /**
   * Normalize the answer from backend to option letter (a, b, c, or d)
   * Handles both letter format ("c") and full-text format ("manifesto")
   */
  normalizeAnswer(question: any): string | null {
    if (!question.answer) return null;
    
    const answer = question.answer.toLowerCase().trim();
    
    // Check if answer is already a single letter (a, b, c, or d)
    if (/^[a-d]$/.test(answer)) {
      return answer;
    }
    
    // Answer is full text - find which option matches
    if (question.option_a?.toLowerCase().trim() === answer) return 'a';
    if (question.option_b?.toLowerCase().trim() === answer) return 'b';
    if (question.option_c?.toLowerCase().trim() === answer) return 'c';
    if (question.option_d?.toLowerCase().trim() === answer) return 'd';
    
    // Fallback: return original answer if no match found
    return answer;
  }

  calculateScore(): number {
    let score = 0;
    
    // Iterate through each subject and its questions
    this.selectedSubjects.forEach((subject, subjectIndex) => {
      const subjectQuestions = this.questionsBySubject[subject] || [];
      subjectQuestions.forEach((question, questionIndex) => {
        const key = `${subject}_${questionIndex}`;
        const selectedAnswer = this.selectedAnswers()[key];
        const normalizedCorrectAnswer = this.normalizeAnswer(question);
        
        if (selectedAnswer && normalizedCorrectAnswer && 
            selectedAnswer.toLowerCase() === normalizedCorrectAnswer.toLowerCase()) {
          score++;
        }
      });
    });
    
    return score;
  }

  exitTest() {
    this.showExitModal.set(true);
  }

  confirmExit() {
    this.stopTimer();
    const score = this.calculateScore();
    const totalQuestions = this.getTotalQuestions();
    const questionsAnswered = Object.keys(this.selectedAnswers()).length;
    // Calculate percentage and ensure it's between 0 and 100
    const rawPercentage = totalQuestions > 0 ? (score / totalQuestions) * 100 : 0;
    const percentage = Math.min(100, Math.max(0, Math.round(rawPercentage)));
    
    // Prepare detailed question results
    const questionResults: any[] = [];
    this.selectedSubjects.forEach(subject => {
      const subjectQuestions = this.questionsBySubject[subject] || [];
      subjectQuestions.forEach((question, questionIndex) => {
        const key = `${subject}_${questionIndex}`;
        const userAnswer = this.selectedAnswers()[key];
        const normalizedCorrectAnswer = this.normalizeAnswer(question);
        
        questionResults.push({
          subject: subject,
          question: question.question,
          userAnswer: userAnswer || undefined,
          correctAnswer: normalizedCorrectAnswer,
          isCorrect: userAnswer && normalizedCorrectAnswer && 
                     userAnswer.toLowerCase() === normalizedCorrectAnswer.toLowerCase(),
          options: [
            { id: 'a', text: question.option_a },
            { id: 'b', text: question.option_b },
            { id: 'c', text: question.option_c },
            { id: 'd', text: question.option_d }
          ]
        });
      });
    });

    const testResult = {
      examType: 'JAMB',
      subjects: this.selectedSubjects,
      durationUsed: Math.round((this.initialTime - this.timeRemaining()) / 60),
      totalQuestions: totalQuestions,
      questionsAnswered: questionsAnswered,
      correctAnswers: score,
      wrongAnswers: questionsAnswered - score,
      score: score,
      percentage: percentage,
      questions: questionResults
    };

    this.clearState();
    this.router.navigate(['/test-results'], { state: { testResult } });
  }

  cancelExit() {
    this.showExitModal.set(false);
  }

  private saveState(): void {
    const state = {
      selectedSubjects: this.selectedSubjects,
      customDuration: this.customDuration,
      initialTime: this.initialTime,
      timeRemaining: this.timeRemaining(),
      currentSubjectIndex: this.currentSubjectIndex(),
      currentQuestionInSubject: this.currentQuestionInSubject(),
      selectedAnswers: this.selectedAnswers(),
      questionsBySubject: this.questionsBySubject
    };
    try {
      sessionStorage.setItem(this.STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error('Failed to save test state:', error);
    }
  }

  private loadState(): any {
    try {
      const saved = sessionStorage.getItem(this.STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch (error) {
      console.error('Failed to load test state:', error);
      return null;
    }
  }

  private clearState(): void {
    try {
      sessionStorage.removeItem(this.STORAGE_KEY);
    } catch (error) {
      console.error('Failed to clear test state:', error);
    }
  }
}
