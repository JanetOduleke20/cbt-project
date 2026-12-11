import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, FormsModule, Validators } from '@angular/forms';
import { DashboardNavbar } from '../dashboard-navbar/dashboard-navbar';
import { UserService } from '../shared/services/user.service';
import { NotificationService } from '../shared/services/notification.service';
import { User } from '../shared/models/user.model';
import { finalize } from 'rxjs/operators';

interface ScoreGoal {
  exam_type: string;
  subjects: { name: string; target_score: number }[];
  total_target_score: number;
}

@Component({
  selector: 'app-profile',
  imports: [CommonModule, ReactiveFormsModule, FormsModule, DashboardNavbar],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class ProfileComponent implements OnInit {
  currentUser: User | null = null;
  profileForm!: FormGroup;
  passwordForm!: FormGroup;
  scoreGoalForm!: FormGroup;
  
  isLoading = false;
  isSavingProfile = false;
  isSavingPassword = false;
  isSavingGoal = false;
  showPasswordFields = false;
  activeTab: 'profile' | 'password' | 'goals' = 'profile';
  
  profileImageUrl: string | null = null;
  selectedFile: File | null = null;
  imagePreview: string | null = null;
  
  scoreGoals: ScoreGoal[] = [];
  selectedGoalExam: string = '';
  goalSubjects: { name: string; target_score: number }[] = [];
  
  examTypes = ['JAMB', 'WAEC', 'NECO'];
  
  // Subject options for each exam type
  jambSubjects = ['English', 'Mathematics', 'Physics', 'Chemistry', 'Biology', 'Economics', 'Government', 'Literature', 'CRK', 'Commerce'];
  waecSubjects = ['English', 'Mathematics', 'Physics', 'Chemistry', 'Biology', 'Economics', 'Government', 'Geography', 'Literature', 'Civic Education', 'Agricultural Science', 'Commerce', 'Accounting'];
  necoSubjects = ['English', 'Mathematics', 'Physics', 'Chemistry', 'Biology', 'Economics', 'Government', 'Geography', 'Literature', 'Civic Education', 'Agricultural Science', 'Commerce', 'Accounting'];

  whatsappGroups = [
    { name: 'Whatsapp Community', link: 'https://chat.whatsapp.com/GfDYctt1ukUCiNP3IpaUHO', members: '' },
    // { name: 'WAEC Study Group', link: 'https://chat.whatsapp.com/waec2026', members: '189+' },
    // { name: 'NECO Prep Community', link: 'https://chat.whatsapp.com/neco2026', members: '156+' }
  ];

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private notificationService: NotificationService
  ) {
    this.initForms();
  }

  ngOnInit(): void {
    this.loadUserProfile();
  }

  initForms(): void {
    this.profileForm = this.fb.group({
      full_name: ['', Validators.required],
      email: ['', [Validators.email]],
      school_name: [''],
      city: [''],
      country: ['']
    });

    this.passwordForm = this.fb.group({
      current_password: ['', Validators.required],
      new_password: ['', [Validators.required, Validators.minLength(6)]],
      confirm_password: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });

    this.scoreGoalForm = this.fb.group({
      exam_type: ['', Validators.required],
      total_target_score: [0, [Validators.required, Validators.min(1)]]
    });
  }

  passwordMatchValidator(g: FormGroup) {
    return g.get('new_password')?.value === g.get('confirm_password')?.value
      ? null : { mismatch: true };
  }

  loadUserProfile(): void {
    // Try to get cached user first
    const cachedUser = this.userService.getUserValue();
    if (cachedUser) {
      this.currentUser = cachedUser;
      this.populateForm(cachedUser);
      this.loadScoreGoals(cachedUser.id);
      return;
    }

    // If no cached user, fetch from API
    this.isLoading = true;
    this.userService.getCurrentUser()
      .pipe(
        finalize(() => {
          this.isLoading = false;
        })
      )
      .subscribe({
        next: (user) => {
          this.currentUser = user;
          this.populateForm(user);
          this.loadScoreGoals(user.id);
        },
        error: (err) => {
          console.error('Error loading profile:', err);
          this.notificationService.error('Failed to load profile');
        }
      });
  }

  private populateForm(user: User): void {
    this.profileForm.patchValue({
      full_name: user.full_name,
      email: user.email || '',
      school_name: user.school_name || '',
      city: user.city || '',
      country: user.country || ''
    });
  }

  private loadScoreGoals(userId: number): void {
    const savedGoals = localStorage.getItem(`scoreGoals_${userId}`);
    if (savedGoals) {
      try {
        this.scoreGoals = JSON.parse(savedGoals);
      } catch (e) {
        console.error('Error parsing score goals:', e);
      }
    }
  }

  onProfileImageChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.selectedFile = input.files[0];
      
      // Create image preview
      const reader = new FileReader();
      reader.onload = (e) => {
        this.imagePreview = e.target?.result as string;
      };
      reader.readAsDataURL(this.selectedFile);
    }
  }

  removeProfileImage(): void {
    this.selectedFile = null;
    this.imagePreview = null;
    this.profileImageUrl = null;
  }

  saveProfile(): void {
    if (this.profileForm.invalid) {
      this.notificationService.error('Please fill in all required fields');
      return;
    }

    this.isSavingProfile = true;
    const formData = this.profileForm.value;

    // TODO: If profile image is selected, upload it first then update profile
    // For now, just update text fields
    this.userService.updateUser(formData).subscribe({
      next: (user) => {
        this.currentUser = user;
        this.notificationService.success('Profile updated successfully');
        this.isSavingProfile = false;
      },
      error: (err) => {
        console.error('Error updating profile:', err);
        this.notificationService.error('Failed to update profile');
        this.isSavingProfile = false;
      }
    });
  }

  savePassword(): void {
    if (this.passwordForm.invalid) {
      if (this.passwordForm.errors?.['mismatch']) {
        this.notificationService.error('Passwords do not match');
      } else {
        this.notificationService.error('Please fill in all password fields correctly');
      }
      return;
    }

    this.isSavingPassword = true;
    const { current_password, new_password } = this.passwordForm.value;

    this.userService.changePassword(current_password, new_password).subscribe({
      next: () => {
        this.notificationService.success('Password updated successfully');
        this.passwordForm.reset();
        this.isSavingPassword = false;
        this.showPasswordFields = false;
      },
      error: (err) => {
        console.error('Error changing password:', err);
        this.notificationService.error(err.error?.message || 'Failed to update password');
        this.isSavingPassword = false;
      }
    });
  }

  addSubjectToGoal(): void {
    if (!this.selectedGoalExam) {
      this.notificationService.error('Please select an exam type first');
      return;
    }
    
    this.goalSubjects.push({ name: '', target_score: 0 });
  }

  removeSubjectFromGoal(index: number): void {
    this.goalSubjects.splice(index, 1);
    this.updateTotalTargetScore();
  }

  updateTotalTargetScore(): void {
    const total = this.goalSubjects.reduce((sum, subject) => sum + (subject.target_score || 0), 0);
    this.scoreGoalForm.patchValue({ total_target_score: total });
  }

  saveScoreGoal(): void {
    if (!this.selectedGoalExam) {
      this.notificationService.error('Please select an exam type');
      return;
    }

    if (this.goalSubjects.length === 0) {
      this.notificationService.error('Please add at least one subject');
      return;
    }

    const hasEmptySubject = this.goalSubjects.some(s => !s.name || s.target_score <= 0);
    if (hasEmptySubject) {
      this.notificationService.error('Please fill in all subject names and target scores');
      return;
    }

    this.isSavingGoal = true;

    const newGoal: ScoreGoal = {
      exam_type: this.selectedGoalExam,
      subjects: [...this.goalSubjects],
      total_target_score: this.goalSubjects.reduce((sum, s) => sum + s.target_score, 0)
    };

    // Remove existing goal for this exam type if any
    this.scoreGoals = this.scoreGoals.filter(g => g.exam_type !== this.selectedGoalExam);
    this.scoreGoals.push(newGoal);

    // Save to localStorage
    if (this.currentUser) {
      localStorage.setItem(`scoreGoals_${this.currentUser.id}`, JSON.stringify(this.scoreGoals));
    }

    this.notificationService.success(`${this.selectedGoalExam} score goal saved successfully!`);
    
    // Reset form
    this.selectedGoalExam = '';
    this.goalSubjects = [];
    this.scoreGoalForm.reset();
    this.isSavingGoal = false;
  }

  deleteScoreGoal(examType: string): void {
    this.scoreGoals = this.scoreGoals.filter(g => g.exam_type !== examType);
    if (this.currentUser) {
      localStorage.setItem(`scoreGoals_${this.currentUser.id}`, JSON.stringify(this.scoreGoals));
    }
    this.notificationService.success('Score goal deleted');
  }

  getExamGoal(examType: string): ScoreGoal | undefined {
    return this.scoreGoals.find(g => g.exam_type === examType);
  }

  onExamTypeChange(): void {
    this.goalSubjects = [];
    this.scoreGoalForm.patchValue({ total_target_score: 0 });
  }

  getSubjectOptions(): string[] {
    switch (this.selectedGoalExam) {
      case 'JAMB': return this.jambSubjects;
      case 'WAEC': return this.waecSubjects;
      case 'NECO': return this.necoSubjects;
      default: return [];
    }
  }

  joinWhatsappGroup(link: string): void {
    window.open(link, '_blank');
  }

  getInitials(name: string): string {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  }

  setActiveTab(tab: 'profile' | 'password' | 'goals'): void {
    this.activeTab = tab;
  }
}
