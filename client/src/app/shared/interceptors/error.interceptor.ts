import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { NotificationService } from '../services/notification.service';
import { AuthService } from '../services/auth.service';

/**
 * HTTP Interceptor that catches backend errors and displays them via notifications
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notificationService = inject(NotificationService);
  const authService = inject(AuthService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let errorMessage = 'An unexpected error occurred';
      let errorTitle = 'Error';

      if (error.error instanceof ErrorEvent) {
        // Client-side error
        errorMessage = error.error.message || errorMessage;
        errorTitle = 'Client Error';
      } else {
        // Backend error
        if (error.status === 0) {
          errorMessage = 'Unable to connect to the server. Please check your internet connection.';
          errorTitle = 'Connection Error';
        } else if (error.status === 400) {
          errorMessage = error.error?.message || 'Invalid request data';
          errorTitle = 'Bad Request';
        } else if (error.status === 401) {
          // Handle unauthorized - clear token and redirect to login
          errorMessage = error.error?.message || 'Your session has expired. Please log in again.';
          errorTitle = 'Session Expired';
          
          // Clear authentication data
          authService.logout();
          
          // Redirect to login with return URL
          const currentUrl = router.url;
          router.navigate(['/login'], { 
            queryParams: { 
              returnUrl: currentUrl,
              sessionExpired: 'true'
            } 
          });
        } else if (error.status === 403) {
          errorMessage = error.error?.message || 'You do not have permission to access this resource.';
          errorTitle = 'Forbidden';
        } else if (error.status === 404) {
          errorMessage = error.error?.message || 'The requested resource was not found.';
          errorTitle = 'Not Found';
        } else if (error.status === 422) {
          errorMessage = error.error?.message || 'Validation error occurred';
          errorTitle = 'Validation Error';
        } else if (error.status === 500) {
          errorMessage = error.error?.message || 'Internal server error. Please try again later.';
          errorTitle = 'Server Error';
        } else if (error.status === 503) {
          errorMessage = 'Service temporarily unavailable. Please try again later.';
          errorTitle = 'Service Unavailable';
        } else {
          errorMessage = error.error?.message || error.message || errorMessage;
          errorTitle = `Error ${error.status}`;
        }
      }

      // Display the error notification (except for 401 which shows in login page)
      if (error.status !== 401) {
        notificationService.error(errorMessage, {
          title: errorTitle,
          duration: 8000, // Errors stay longer
          dismissible: true
        });
      }

      // Re-throw the error so it can still be handled by the component if needed
      return throwError(() => error);
    })
  );
};
