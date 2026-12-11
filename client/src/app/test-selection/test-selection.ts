import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DashboardNavbar } from '../dashboard-navbar/dashboard-navbar';
import { AdminService } from '../shared/services/admin.service';
import { NotificationService } from '../shared/services/notification.service';
import { QuestionsService } from '../shared/services/questions.service';
import { forkJoin } from 'rxjs';

interface Subject {
    id: string;
    subject: string;
    questionCount?: number;
    hasQuestions?: boolean;
}

interface TestType {
    id: string;
    name: string;
    shortName: string;
    description: string;
    availableSubjects: Subject[];
    compulsorySubjects: string[];
    maxSubjects?: number;
}

interface FloatingItem {
    emoji: string;
    top: number;
    left: number;
    size: number;
    delay: number;
}

@Component({
    selector: 'app-test-selection',
    standalone: true,
    imports: [CommonModule, FormsModule, DashboardNavbar],
    templateUrl: './test-selection.html',
    styleUrl: './test-selection.css'
})
export class TestSelection implements OnInit {
    currentStep = signal(1);
    selectedTestType = signal<string | null>(null);
    selectedSubjects = signal<string[]>([]);
    selectedDuration = signal<number | null>(null);
    durationType = signal<'standard' | 'custom'>('standard');
    customHours = signal<number>(0);
    customMinutes = signal<number>(0);

    testTypes = signal<TestType[]>([
        {
            id: 'jamb',
            name: 'JAMB CBT',
            shortName: 'JAMB',
            description: 'Joint Admissions and Matriculation Board',
            compulsorySubjects: [],
            maxSubjects: 4,
            availableSubjects: []
        },
        {
            id: 'waec',
            name: 'WAEC',
            shortName: 'WAEC',
            description: 'West African Examinations Council',
            compulsorySubjects: [],
            availableSubjects: []
        },
        {
            id: 'neco',
            name: 'NECO',
            shortName: 'NECO',
            description: 'National Examinations Council',
            compulsorySubjects: [],
            availableSubjects: []
        }
    ]);

    // Standard exam durations based on exam type
    getStandardDuration(): number {
        const testType = this.selectedTestType();
        if (testType === 'jamb') {
            return 180; // 3 hours for JAMB
        } else if (testType === 'waec' || testType === 'neco') {
            return 120; // 2 hours for WAEC/NECO
        }
        return 120; // default
    }

    getStandardDurationLabel(): string {
        const testType = this.selectedTestType();
        if (testType === 'jamb') {
            return '3 hours';
        } else if (testType === 'waec' || testType === 'neco') {
            return '2 hours';
        }
        return '2 hours';
    }

    // Decorative floating items for background
    floatingItems: FloatingItem[] = [];
    isLoadingSubjects = signal(false);
    subjectSearchQuery = signal('');
    initialDisplayLimit = 10; // Number of subjects to show initially

    constructor(
        private router: Router,
        private adminService: AdminService,
        private notificationService: NotificationService,
        private questionsService: QuestionsService
    ) {
        this.generateFloatingItems();
    }

    ngOnInit() {
        this.loadSubjects();
    }

    loadSubjects() {
        this.isLoadingSubjects.set(true);
        
        
        // Fetch both subjects and all questions in parallel
        forkJoin({
            subjects: this.adminService.fetchSubjects(),
            questions: this.questionsService.getQuestions()
        }).subscribe({
            next: (result) => {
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


                // Convert subjects to the format expected by the component
                const formattedSubjects: Subject[] = subjects.map((subject: any) => ({
                    id: subject.name?.toLowerCase().replace(/\s+/g, '_') || subject.id,
                    subject: subject.subject || subject.subject_name || subject.title,
                    questionCount: 0,
                    hasQuestions: false
                }));

                // Get all questions from the response
                const allQuestions = result.questions.questions || [];

                // Count questions per subject across ALL exam types
                const subjectQuestionCounts = new Map<string, number>();
                
                // Count questions by subject (regardless of exam type)
                allQuestions.forEach((question: any) => {
                    const subject = question.subject?.toLowerCase();
                    
                    if (subject) {
                        const currentCount = subjectQuestionCounts.get(subject) || 0;
                        subjectQuestionCounts.set(subject, currentCount + 1);
                    }
                });

                // console.log('Total question counts by subject:', Array.from(subjectQuestionCounts.entries()).map(([subject, count]) => ({ subject, count })));

                // Update subjects with question availability
                const subjectsWithCounts = formattedSubjects.map(subject => {
                    const count = subjectQuestionCounts.get(subject.subject.toLowerCase()) || 0;
                    return {
                        ...subject,
                        questionCount: count,
                        hasQuestions: count > 0
                    };
                });

                // Sort subjects: available subjects first, then alphabetically
                subjectsWithCounts.sort((a, b) => {
                    if (a.hasQuestions && !b.hasQuestions) return -1;
                    if (!a.hasQuestions && b.hasQuestions) return 1;
                    return a.subject.localeCompare(b.subject);
                });

                // Update all test types with the same sorted subjects list
                this.testTypes.update(types => 
                    types.map(testType => ({
                        ...testType,
                        availableSubjects: subjectsWithCounts
                    }))
                );

                this.isLoadingSubjects.set(false);
            },
            error: (error) => {
                console.error('Error loading subjects and questions:', error);
                console.error('Error status:', error.status);
                console.error('Error message:', error.message);
                console.error('Error details:', error.error);
                
                let errorMessage = 'Failed to load subjects and questions from database';
                if (error.status === 0) {
                    errorMessage = 'Cannot connect to server. Please ensure you are connected to the internet.';
                } else if (error.status === 404) {
                    errorMessage = 'Questions endpoint not found. Please check the API URL.';
                } else if (error.error?.message) {
                    errorMessage = error.error.message;
                }
                
                this.notificationService.error(errorMessage);
                this.isLoadingSubjects.set(false);
            }
        });
    }

    private generateFloatingItems() {
        const studyEmojis = [
            '📃', '📄', '🧾', '📊', '📈', '📉',
            '🧮', '🔬', '🧪', '⚗️', '🔭', '🧠', '💡', '🎓', '🏫', '🎒',
            '⏰', '🕒', '⌛', '🎯', '🪄', '🪜', '🧑‍🏫', '👩‍🏫', '👨‍🏫', '📅',
            '📚', '📖', '📘', '📗', '📕', '📙', '📓', '📔', '📒', '📑','📚', '📖', '📘', '📗', '📕', '📙', '📓', '📔', '📒', '📑',
            '✏️', '📝', '🖊️', '🖋️', '✍️', '🖍️', '📏', '📐', '📎', '📌',
            '📋', '🗂️', '🗒️', '📜', '📃', '📄', '🧾', '📊', '📈', '📉',
            '🧮', '🔬', '🧪', '⚗️', '🔭', '🧠', '💡', '🎓', '🏫', '🎒',
            '⏰', '🕒', '⌛', '🎯', '🪄', '🪜', '🧑‍🏫', '👩‍🏫', '👨‍🏫', '📅',
            '📚', '📖', '📘', '📗', '📕', '📙', '📓', '📔', '📒', '📑',
            '✏️', '📝', '🖊️', '🖋️', '✍️', '🖍️', '📏', '📐'
        ];


        // Generate 50 floating items with random positions
        for (let i = 0; i < 150; i++) {
            this.floatingItems.push({
                emoji: studyEmojis[Math.floor(Math.random() * studyEmojis.length)],
                top: Math.random() * 100,
                left: Math.random() * 100,
                size: 1.5 + Math.random() * 1, // 1.5rem to 3rem
                delay: Math.random() * 6 // 0 to 6 seconds
            });
        }
    }

    selectTestType(typeId: string) {
        this.selectedTestType.set(typeId);
        // Clear previously selected subjects when changing test type
        this.selectedSubjects.set([]);
        // Reset search query
        this.subjectSearchQuery.set('');
    }

    getFilteredSubjects(): Subject[] {
        const testType = this.getSelectedTestType();
        if (!testType) return [];

        const searchQuery = this.subjectSearchQuery().toLowerCase().trim();
        let filteredSubjects = testType.availableSubjects;

        // If searching, filter by search query
        if (searchQuery) {
            filteredSubjects = filteredSubjects.filter(subject => 
                subject.subject.toLowerCase().includes(searchQuery)
            );
        } else {
            // Otherwise, return only the first few subjects (already sorted with available first)
            filteredSubjects = filteredSubjects.slice(0, this.initialDisplayLimit);
        }

        return filteredSubjects;
    }

    hasMoreSubjects(): boolean {
        const testType = this.getSelectedTestType();
        if (!testType) return false;
        return testType.availableSubjects.length > this.initialDisplayLimit;
    }

    getTotalSubjectsCount(): number {
        const testType = this.getSelectedTestType();
        return testType?.availableSubjects.length || 0;
    }

    getAvailableSubjectsCount(): number {
        const testType = this.getSelectedTestType();
        if (!testType) return 0;
        return testType.availableSubjects.filter(s => s.hasQuestions).length;
    }

    isSubjectAvailable(subjectId: string): boolean {
        const testType = this.testTypes().find(t => t.id === this.selectedTestType());
        const subject = testType?.availableSubjects.find(s => s.id === subjectId);
        return subject?.hasQuestions || false;
    }

    toggleSubject(subjectId: string) {
        const testType = this.testTypes().find(t => t.id === this.selectedTestType());
        const subject = testType?.availableSubjects.find(s => s.id === subjectId);
        
        // Don't allow selecting subjects without questions
        if (!subject?.hasQuestions) {
            return;
        }
        
        const isCompulsory = testType?.compulsorySubjects.includes(subjectId);

        // Don't allow deselecting compulsory subjects
        if (isCompulsory) {
            return;
        }

        const currentSubjects = this.selectedSubjects();
        const index = currentSubjects.indexOf(subjectId);

        if (index > -1) {
            // Remove subject
            this.selectedSubjects.update(subjects => subjects.filter(s => s !== subjectId));
        } else {
            // Add subject if within limits
            if (testType?.maxSubjects && currentSubjects.length >= testType.maxSubjects) {
                return; // Max subjects reached
            }
            this.selectedSubjects.update(subjects => [...subjects, subjectId]);
        }
    }

    isSubjectSelected(subjectId: string): boolean {
        return this.selectedSubjects().includes(subjectId);
    }

    isSubjectCompulsory(subjectId: string): boolean {
        const testType = this.testTypes().find(t => t.id === this.selectedTestType());
        return testType?.compulsorySubjects.includes(subjectId) || false;
    }

    canSelectMoreSubjects(): boolean {
        const testType = this.testTypes().find(t => t.id === this.selectedTestType());
        if (!testType?.maxSubjects) return true;
        return this.selectedSubjects().length < testType.maxSubjects;
    }

    selectDurationType(type: 'standard' | 'custom') {
        this.durationType.set(type);
        if (type === 'standard') {
            this.selectedDuration.set(this.getStandardDuration());
        } else {
            // Reset custom duration when switching to custom
            this.customHours.set(0);
            this.customMinutes.set(0);
            this.selectedDuration.set(null);
        }
    }

    updateCustomDuration() {
        const hours = this.customHours();
        const minutes = this.customMinutes();
        const totalMinutes = (hours * 60) + minutes;
        
        if (totalMinutes > 0) {
            this.selectedDuration.set(totalMinutes);
        } else {
            this.selectedDuration.set(null);
        }
    }

    isCustomDurationValid(): boolean {
        return this.durationType() === 'custom' && 
               (this.customHours() > 0 || this.customMinutes() > 0) &&
               this.selectedDuration() !== null &&
               this.selectedDuration()! <= 360; // Max 6 hours
    }

    nextStep() {
        if (this.currentStep() === 1 && this.selectedTestType()) {
            this.currentStep.set(2);
        } else if (this.currentStep() === 2 && this.selectedSubjects().length > 0) {
            this.currentStep.set(3);
        }
    }

    previousStep() {
        if (this.currentStep() > 1) {
            this.currentStep.update(step => step - 1);
        }
    }

    startTest() {
        if (this.selectedTestType() && this.selectedSubjects().length > 0 && this.selectedDuration()) {
            const testType = this.selectedTestType();
            const subjectNames = this.getSelectedSubjectNames();
            const duration = this.selectedDuration();
                        
            console.log('Selected subject IDs:', this.selectedSubjects());
            console.log('Selected subject names:', subjectNames);
      
            this.router.navigate([`/test/${testType}`], {
                state: {
                    subjects: subjectNames,
                    duration: duration
                }
            });
        }
    }

    getSelectedTestType(): TestType | undefined {
        return this.testTypes().find(t => t.id === this.selectedTestType());
    }

    getSelectedSubjectNames(): string[] {
        const testType = this.getSelectedTestType();
        if (!testType) return [];

        return this.selectedSubjects()
            .map(id => testType.availableSubjects.find(s => s.id === id)?.subject)
            .filter(name => name !== undefined) as string[];
    }
}
