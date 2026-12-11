import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { AdminNavbar } from '../admin-navbar/admin-navbar';
import { AdminService } from '../shared/services/admin.service';
import { NotificationService } from '../shared/services/notification.service';

@Component({
    selector: 'app-question-upload',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, FormsModule, AdminNavbar],
    templateUrl: './question-upload.html',
    styleUrl: './question-upload.css',
})
export class QuestionUpload implements OnInit {
    private adminService = inject(AdminService);
    private notificationService = inject(NotificationService);
    private cdr = inject(ChangeDetectorRef);

    subjects: any[] = [];
    filteredSubjects: any[] = [];
    subjectSearchQuery: string = '';
    isSubjectDropdownOpen: boolean = false;
    selectedSubjectDisplay: string = '';
    isPageLoading = true;
    uploadForm!: FormGroup;
    isDragging = false;
    isUploading = false;
    selectedFile: File | null = null;
    uploadMethod: 'file' | 'link' = 'file';

    constructor(private fb: FormBuilder) { }
    

    ngOnInit() {
        this.initializeForm();
        this.loadSubjects();
    }

    loadSubjects() {
        this.isPageLoading = true;
        this.adminService.fetchSubjects().subscribe({
            next: (response: any) => {
                
                // Handle different response structures
                if (Array.isArray(response)) {
                    this.subjects = response;
                    
                } else if (response.subjects && Array.isArray(response.subjects)) {
                    this.subjects = response.subjects;
                } else if (response.data && Array.isArray(response.data)) {
                    this.subjects = response.data;
                } else {
                    this.subjects = [];
                }
                
                // Initialize filtered subjects
                this.filteredSubjects = [...this.subjects];
                
                // if (this.subjects.length > 0) {
                //     console.log('First subject structure:', this.subjects[0]);
                // }
                
                this.isPageLoading = false;
                this.cdr.detectChanges();
            },
            error: (error: any) => {
                console.error('Error loading subjects:', error);
                this.notificationService.error('Failed to load subjects');
                this.isPageLoading = false;
                this.cdr.detectChanges();
            }
        });
    }

    initializeForm() {
        this.uploadForm = this.fb.group({
            driveLink: ['', [Validators.pattern(/^https:\/\/(drive|docs)\.google\.com\/.+$/)]],
            examType: ['JAMB', Validators.required],
            subject: ['', Validators.required],
            year: ['', Validators.required]
        });
    }

    switchUploadMethod(method: 'file' | 'link') {
        this.uploadMethod = method;
        this.selectedFile = null;
        this.uploadForm.patchValue({ driveLink: '' });
    }

    onDragOver(event: DragEvent) {
        event.preventDefault();
        event.stopPropagation();
        this.isDragging = true;
    }

    onDragLeave(event: DragEvent) {
        event.preventDefault();
        event.stopPropagation();
        this.isDragging = false;
    }

    onDrop(event: DragEvent) {
        event.preventDefault();
        event.stopPropagation();
        this.isDragging = false;

        const files = event.dataTransfer?.files;
        if (files && files.length > 0) {
            this.handleFileSelection(files[0]);
        }
    }

    onFileSelected(event: Event) {
        const input = event.target as HTMLInputElement;
        if (input.files && input.files.length > 0) {
            this.handleFileSelection(input.files[0]);
        }
    }

    handleFileSelection(file: File) {
        const validExtensions = ['.xlsx', '.xls'];
        const fileExtension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();

        if (!validExtensions.includes(fileExtension)) {
            this.notificationService.error('Invalid file type. Please upload an Excel file (.xlsx or .xls)');
            return;
        }

        if (file.size > 10 * 1024 * 1024) { // 10MB limit
            this.notificationService.error('File size exceeds 10MB limit');
            return;
        }

        this.selectedFile = file;
        this.notificationService.success(`File selected: ${file.name}`);
    }

    removeFile() {
        this.selectedFile = null;
    }

    triggerFileInput() {
        const fileInput = document.getElementById('fileInput') as HTMLInputElement;
        fileInput?.click();
    }

    uploadQuestions() {
        if (this.isUploading) return;

        // Validate based on upload method
        if (this.uploadMethod === 'file' && !this.selectedFile) {
            this.notificationService.error('Please select a file to upload');
            return;
        }

        if (this.uploadMethod === 'link' && !this.uploadForm.value.driveLink) {
            this.notificationService.error('Please provide a Google Drive link');
            return;
        }

        if (!this.uploadForm.value.examType || !this.uploadForm.value.subject || !this.uploadForm.value.year) {
            this.notificationService.error('Please select test type, subject, and year');
            return;
        }

        this.isUploading = true;

        const uploadObservable = this.uploadMethod === 'file' && this.selectedFile
            ? this.adminService.uploadQuestionsFile(
                this.selectedFile,
                this.uploadForm.value.examType,
                this.uploadForm.value.subject,
                this.uploadForm.value.year
            )
            : this.adminService.uploadQuestionsByLink(
                this.uploadForm.value.driveLink,
                this.uploadForm.value.examType,
                this.uploadForm.value.subject,
                this.uploadForm.value.year
            );

        uploadObservable.subscribe({
            next: (response: any) => {
                this.notificationService.success('Questions uploaded successfully!');
                this.resetForm();
                this.isUploading = false;
                console.log(response);
                
            },
            error: (error: any) => {
                this.notificationService.error(
                    error.error?.message || 'Failed to upload questions. Please try again.'
                );
                this.isUploading = false;
            }
        });
    }

    resetForm() {
        this.selectedFile = null;
        this.selectedSubjectDisplay = '';
        this.uploadForm.reset({
            examType: 'JAMB',
            subject: '',
            driveLink: '',
            year: ''
        });
    }

    toggleSubjectDropdown() {
        this.isSubjectDropdownOpen = !this.isSubjectDropdownOpen;
        if (this.isSubjectDropdownOpen) {
            setTimeout(() => {
                const searchInput = document.getElementById('subjectSearch') as HTMLInputElement;
                searchInput?.focus();
            }, 100);
        }
    }

    closeSubjectDropdown() {
        this.isSubjectDropdownOpen = false;
        this.subjectSearchQuery = '';
        this.filteredSubjects = [...this.subjects];
    }

    selectSubject(subject: any) {
        const subjectValue = subject.name || subject.subject || subject;
        this.uploadForm.patchValue({ subject: subjectValue });
        this.selectedSubjectDisplay = subjectValue;
        this.closeSubjectDropdown();
    }

    filterSubjects() {
        const query = this.subjectSearchQuery.toLowerCase().trim();
        
        if (!query) {
            this.filteredSubjects = [...this.subjects];
        } else {
            this.filteredSubjects = this.subjects.filter(subject => {
                const subjectName = (subject.name || subject.subject || subject).toLowerCase();
                return subjectName.includes(query);
            });
        }
    }

    get formControls() {
        return this.uploadForm.controls;
    }
}
