import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule, FormBuilder, FormGroup, FormArray, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { NotificationService } from '../shared/services/notification.service';
import { AuthService } from '../shared/services/auth.service';

// Custom Validators
class PasswordValidators {
  static passwordStrength(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    if (!value) return null;

    const hasMinLength = value.length >= 8;
    const hasUpperCase = /[A-Z]/.test(value);
    const hasLowerCase = /[a-z]/.test(value);
    const hasNumber = /[0-9]/.test(value);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(value);

    const passwordValid = hasMinLength && hasUpperCase && hasLowerCase && hasNumber && hasSpecialChar;

    return !passwordValid ? {
      passwordStrength: {
        hasMinLength,
        hasUpperCase,
        hasLowerCase,
        hasNumber,
        hasSpecialChar
      }
    } : null;
  }

  static passwordsMatch(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');

    if (!password || !confirmPassword) return null;

    return password.value === confirmPassword.value ? null : { passwordsNotMatch: true };
  }
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register implements OnInit {
  private baseUrl = environment.apiBaseUrl;
  private notificationService = inject(NotificationService);

  currentStep = 1;
  showPassword = false;
  showConfirmPassword = false;

  step1Form!: FormGroup;
  step2Form!: FormGroup;

  examOptions: any = [
    { id: 'JAMB', name: 'JAMB (UTME)', badge: 'Popular', description: 'Joint Admissions and Matriculation Board - University entrance exam' },
    { id: 'WAEC', name: 'WAEC (SSCE)', badge: '', description: 'West African Examinations Council - Senior School Certificate Examination' },
    { id: 'NECO', name: 'NECO', badge: '', description: 'National Examinations Council - Alternative to WAEC' },
    { id: 'Post-UTME', name: 'Post-UTME', badge: '', description: 'University-specific screening examinations' }
  ];

  ogbomosoSecondarySchools = [
    { name: "Adeniran Memorial Grammar School", lga: "Ogbomoso" },
    { name: "Aare Ago High School", lga: "Ogbomoso" },
    { name: "Millennium Model Secondary School", lga: "Ogbomoso" },
    { name: "Soun Secondary School", lga: "Ogbomoso" },
    { name: "Anglican High School, Sabo", lga: "Ogbomoso" },
    { name: "Baptist Secondary Grammar School", lga: "Ogbomoso South" },
    { name: "CAC Grammar School, Oke-Arada", lga: "Ogbomoso South" },
    { name: "Caretaker Community High School", lga: "Ogbomoso South" },
    { name: "Laogun Adeoye Memorial High School", lga: "Ogbomoso South" },
    { name: "Molete Community High School", lga: "Ogbomoso South" },
    { name: "Muslim Comprehensive High School", lga: "Ogbomoso South" },
    { name: "Muslim Grammar School", lga: "Ogbomoso South" },
    { name: "Methodist Secondary Grammar School", lga: "Ogbomoso South" },
    { name: "Ogbomoso Baptist High School", lga: "Ogbomoso South" },
    { name: "Baptist Grammar School, Sunsun", lga: "Ogbomoso South" },
    { name: "Baptist Comprehensive High School", lga: "Ogbomoso South" },
    { name: "Ogbomoso High School", lga: "Ogbomoso South" },
    { name: "Agboola Adibi Millennium High School", lga: "Ogbomoso South" },
    { name: "Emmanuel Agboola Community High School", lga: "Ogbomoso South" },
    { name: "St. Ferdinand Grammar School", lga: "Ogbomoso South" },
    { name: "The Apostolic Church Grammar School", lga: "Ogbomoso South" },
    { name: "Government Technical College, Ogbomoso", lga: "Ogbomoso South" },
    { name: "Muslim Community High School (Senior)", lga: "Ogbomoso South" },
    { name: "Molete Community Junior School", lga: "Ogbomoso South" },
    { name: "Ori-Oke Community High School II", lga: "Ogbomoso" },
    { name: "Nurudeen Grammar School", lga: "Ogbomoso" },
    { name: "Ogbomoso Girls’ High School", lga: "Ogbomoso" },
    { name: "Soun High School I", lga: "Ogbomoso" },
    { name: "Soun High School III", lga: "Ogbomoso" },
    { name: "Community Secondary School, Ijaway", lga: "Ogbomoso" },
    { name: "Oranyan Grammar School II (Ijawaya Road)", lga: "Ogbomoso" },
    { name: "Oke Olola High School", lga: "Ogbomoso" },
    { name: "Community Secondary School, Lagunna", lga: "Ogbomoso" },
    { name: "Oke Oroki Community Grammar School", lga: "Ogbomoso" },
    { name: "Isale Oyo Commercial Secondary School (Ogbomoso axis)", lga: "Ogbomoso" },
    { name: "Isale Oyo Commercial High School (Ogbomoso axis)", lga: "Ogbomoso" },
    { name: "Oranyan Grammar School", lga: "Ogbomoso" },
    { name: "Otefon Grammar School", lga: "Ogbomoso" },
    { name: "Community High School, Obada", lga: "Ogbomoso axis" },
    { name: "Community High School, Lagbedu-Orile", lga: "Ogbomoso axis" },
    { name: "Community High School, Idi-Araba", lga: "Ogbomoso axis" },
    { name: "Community High School, Otamokun", lga: "Ogbomoso axis" },
    { name: "Baptist Grammar School, Ajawa", lga: "Ogbomoso axis" },
    { name: "Community High School, Iwo-Ate", lga: "Ogbomoso axis" },
    { name: "Community High School, Idewure", lga: "Ogbomoso axis" },
    { name: "Community Junior Secondary School, Oke-Olola", lga: "Ogbomoso" },
    { name: "Bode Thomas Memorial Grammar School (Ogbomoso Road axis)", lga: "Ogbomoso axis" },
    { name: "ADS Comprehensive Secondary School (Tede axis)", lga: "Ogbomoso axis" },
    { name: "Community Secondary School, Ijawaya Ashipa", lga: "Ogbomoso axis" },
    { name: "Community Secondary School, Lagunna Eleeke Road", lga: "Ogbomoso axis" }
  ];

  schoolSearch = '';
  schoolDropdownOpen = false;
  years: number[] = [];

  constructor(private fb: FormBuilder, private router: Router, private http: HttpClient) {
    this.generateYears();
  }

  private authService = inject(AuthService);

  ngOnInit() {
    this.initializeForms();
    this.setupConditionalValidation();
  }

  initializeForms() {
    // Step 1 Form: Account Information
    this.step1Form = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      phone_number: ['', [Validators.required, Validators.pattern(/^[0-9]{10,15}$/)]],
      password: ['', [Validators.required, PasswordValidators.passwordStrength]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: PasswordValidators.passwordsMatch });

    // Step 2 Form: Personal Information & Exam Selection
    this.step2Form = this.fb.group({
      yearOfBirth: ['', [Validators.required]],
      city: ['', [Validators.required, Validators.minLength(2)]],
      country: ['Nigeria', [Validators.required]],
      schoolName: [''],
      exams: this.fb.array([], [Validators.required, Validators.minLength(1)])
    });
  }

  setupConditionalValidation() {
    // Update schoolName validation whenever country or city changes
    this.step2Form.get('country')?.valueChanges.subscribe(() => {
      this.updateSchoolNameValidation();
    });

    this.step2Form.get('city')?.valueChanges.subscribe(() => {
      this.updateSchoolNameValidation();
    });

    // Initial validation setup
    this.updateSchoolNameValidation();
  }

  displaySchoolName = false;

  updateSchoolNameValidation() {
    const country = this.step2Form.get('country')?.value;
    const city = this.step2Form.get('city')?.value;
    const schoolNameControl = this.step2Form.get('schoolName');

    if (country?.toLowerCase() === 'nigeria' && city?.toLowerCase() === 'ogbomoso') {
      schoolNameControl?.setValidators([Validators.required]);
      this.displaySchoolName = true;
    } else {
      schoolNameControl?.clearValidators();
      this.displaySchoolName = false;
    }

    schoolNameControl?.updateValueAndValidity();
  }

  get step1Controls() {
    return this.step1Form.controls;
  }

  get step2Controls() {
    return this.step2Form.controls;
  }

  get examsFormArray(): FormArray {
    return this.step2Form.get('exams') as FormArray;
  }

  get filteredSchools() {
    if (!this.schoolSearch.trim()) {
      return this.ogbomosoSecondarySchools;
    }
    const searchTerm = this.schoolSearch.toLowerCase();
    return this.ogbomosoSecondarySchools.filter(school =>
      school.name.toLowerCase().includes(searchTerm)
    );
  }

  generateYears() {
    const currentYear = new Date().getFullYear();
    const startYear = currentYear - 35;
    const endYear = currentYear - 10;

    for (let year = endYear; year >= startYear; year--) {
      this.years.push(year);
    }
  }

  isExamSelected(examId: string): boolean {
    return this.examsFormArray.controls.some(control => control.value === examId);
  }

  toggleExam(examId: string) {
    const index = this.examsFormArray.controls.findIndex(control => control.value === examId);
    if (index > -1) {
      this.examsFormArray.removeAt(index);
    } else {
      this.examsFormArray.push(this.fb.control(examId));
    }
    this.examsFormArray.markAsTouched();
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  // Helper methods for password validation feedback
  get password() {
    return this.step1Form.get('password');
  }

  get confirmPassword() {
    return this.step1Form.get('confirmPassword');
  }

  hasMinLength(): boolean {
    const value = this.password?.value || '';
    return value.length >= 8;
  }

  hasUpperAndLowerCase(): boolean {
    const value = this.password?.value || '';
    return /[a-z]/.test(value) && /[A-Z]/.test(value);
  }

  hasNumber(): boolean {
    const value = this.password?.value || '';
    return /[0-9]/.test(value);
  }

  hasSpecialChar(): boolean {
    const value = this.password?.value || '';
    return /[!@#$%^&*(),.?":{}|<>]/.test(value);
  }

  passwordsMatch(): boolean {
    const pwd = this.password?.value || '';
    const confirmPwd = this.confirmPassword?.value || '';
    return pwd === confirmPwd && confirmPwd.length > 0;
  }

  nextStep() {
    if (this.step1Form.valid) {
      this.currentStep = 2;
    } else {
      this.step1Form.markAllAsTouched();
    }
  }

  previousStep() {
    this.currentStep = 1;
  }

  onSubmit() {
    // Check both forms are valid
    if (!this.step1Form.valid) {
      console.error('Step 1 form is invalid, cannot submit');
      this.notificationService.error('Please go back and complete Step 1 correctly.', {
        title: 'Invalid Form',
        duration: 4000
      });
      return;
    }

    if (this.step2Form.valid) {
      const registrationData = {
        ...this.step1Form.value,
        ...this.step2Form.value
      };

      // Remove confirmPassword before sending to backend
      delete registrationData.confirmPassword;

      console.log('Registration data being sent:', registrationData);
      console.log('API URL:', `${this.baseUrl}/user/register`);

      this.http.post(`${this.baseUrl}/user/register`, registrationData).subscribe({
        next: (response: any) => {
          console.log('Registration successful:', response);
          this.notificationService.success('Registration successful! Welcome aboard!', {
            title: 'Account Created',
            duration: 4000
          });
          this.authService.setToken(response.access_token);
          this.router.navigate(['/dashboard']);
        },
        error: (error) => {
          console.error('Registration error:', error);
          console.error('Error details:', error.error);
          
          // Show error notification
          let errorMessage = 'An error occurred during registration. Please try again.';
          if (error.error?.message) {
            errorMessage = error.error.message;
          } else if (error.error?.error) {
            errorMessage = error.error.error;
          } else if (error.message) {
            errorMessage = error.message;
          }
          
          this.notificationService.error(errorMessage, {
            title: 'Registration Failed',
            duration: 5000
          });
        }
      });
    } else {
      console.log('Step 2 form is invalid');
      console.log('Step 2 form errors:', this.step2Form.errors);
      console.log('Step 2 form controls:', this.step2Form.controls);
      
      // Check which fields are invalid
      Object.keys(this.step2Form.controls).forEach(key => {
        const control = this.step2Form.get(key);
        if (control && control.invalid) {
          console.log(`Invalid field: ${key}`, control.errors);
        }
      });
      
      this.step2Form.markAllAsTouched();
      this.notificationService.warning('Please fill in all required fields correctly.', {
        title: 'Invalid Form',
        duration: 4000
      });
    }
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }

  toggleSchoolDropdown() {
    this.schoolDropdownOpen = !this.schoolDropdownOpen;
    if (this.schoolDropdownOpen) {
      this.schoolSearch = '';
    }
  }

  selectSchool(schoolName: string) {
    this.step2Form.patchValue({ schoolName });
    this.schoolDropdownOpen = false;
    this.schoolSearch = '';
  }

  closeSchoolDropdown() {
    this.schoolDropdownOpen = false;
    this.schoolSearch = '';
  }
}
