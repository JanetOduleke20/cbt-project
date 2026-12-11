import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { NotificationService } from '../shared/services/notification.service';
import { AuthService } from '../shared/services/auth.service';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './login.html',
    styleUrl: './login.css',
})
export class Login implements OnInit {
    private baseUrl = environment.apiBaseUrl;
    private notificationService = inject(NotificationService);
    private authService = inject(AuthService);
    private returnUrl: string = '/dashboard';

    loginForm!: FormGroup;
    showPassword = false;
    isLoading = false;

    constructor(
        private fb: FormBuilder, 
        private router: Router, 
        private route: ActivatedRoute,
        private http: HttpClient
    ) { }

    ngOnInit() {
        // Get return url from query parameters or default to dashboard
        this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/dashboard';
        
        // Check if session expired
        const sessionExpired = this.route.snapshot.queryParams['sessionExpired'];
        if (sessionExpired === 'true') {
            this.notificationService.warning('Your session has expired. Please log in again.', {
                title: 'Session Expired',
                duration: 5000
            });
        }
        
        this.initializeForm();
    }

    

    initializeForm() {
        this.loginForm = this.fb.group({
            email_or_phone: ['', [Validators.required]],
            password: ['', [Validators.required, Validators.minLength(6)]],
            rememberMe: [false]
        });
    }

    get formControls() {
        return this.loginForm.controls;
    }

    togglePasswordVisibility() {
        this.showPassword = !this.showPassword;
    }

    onSubmit() {
        if (this.loginForm.valid) {
            this.isLoading = true;

            this.http.post(`${this.baseUrl}/user/login`, this.loginForm.value).subscribe({
                next: (response: any) => {
                    // Use auth service to store token
                    this.authService.setToken(response.access_token);
                    
                    this.notificationService.success('Login successful! Loading your dashboard...', {
                        title: 'Welcome back!',
                        duration: 3000
                    });
                    
                    this.isLoading = false;
                    
                    // Navigate to return URL or dashboard
                    this.router.navigate([this.returnUrl]);
                },
                error: (error) => {
                    console.error('Login error:', error);
                    this.isLoading = false;
                }
            });
        } else {
            this.loginForm.markAllAsTouched();
            this.notificationService.warning('Please fill in all required fields correctly.', {
                title: 'Invalid Form',
                duration: 4000
            });
        }
    }

    goToRegister() {
        this.router.navigate(['/register']);
    }

    forgotPassword() {
        console.log('Forgot password clicked');
        // Navigate to forgot password page (to be implemented)
    }
}
