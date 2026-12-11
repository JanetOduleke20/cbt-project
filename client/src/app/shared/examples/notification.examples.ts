/**
 * Example component demonstrating all notification types
 * This can be used in any component to test the notification system
 */

import { Component, inject } from '@angular/core';
import { NotificationService } from '../services/notification.service';

export class NotificationExamples {
  private notificationService = inject(NotificationService);

  // Example 1: Simple success notification
  showSimpleSuccess() {
    this.notificationService.success('Operation completed successfully!');
  }

  // Example 2: Success with title and custom duration
  showSuccessWithOptions() {
    this.notificationService.success('Your profile has been updated', {
      title: 'Profile Updated',
      duration: 3000
    });
  }

  // Example 3: Simple error notification
  showSimpleError() {
    this.notificationService.error('Something went wrong!');
  }

  // Example 4: Error with title (longer duration)
  showErrorWithOptions() {
    this.notificationService.error('Unable to save your changes. Please try again.', {
      title: 'Save Failed',
      duration: 8000
    });
  }

  // Example 5: Simple warning notification
  showSimpleWarning() {
    this.notificationService.warning('This action cannot be undone!');
  }

  // Example 6: Warning with title
  showWarningWithOptions() {
    this.notificationService.warning('You have unsaved changes that will be lost.', {
      title: 'Unsaved Changes',
      duration: 6000
    });
  }

  // Example 7: Simple info notification
  showSimpleInfo() {
    this.notificationService.info('New features are now available!');
  }

  // Example 8: Info with title
  showInfoWithOptions() {
    this.notificationService.info('Check out the new dashboard features.', {
      title: 'What\'s New',
      duration: 5000
    });
  }

  // Example 9: Persistent notification (no auto-dismiss)
  showPersistentNotification() {
    this.notificationService.warning('Please read the terms and conditions carefully.', {
      title: 'Important',
      duration: 0, // Won't auto-dismiss
      dismissible: true
    });
  }

  // Example 10: Non-dismissible notification with timer
  showNonDismissible() {
    this.notificationService.info('Processing your request...', {
      title: 'Please Wait',
      duration: 10000,
      dismissible: false // User cannot close it
    });
  }

  // Example 11: Multiple notifications at once
  showMultipleNotifications() {
    this.notificationService.success('First step completed');
    setTimeout(() => {
      this.notificationService.success('Second step completed');
    }, 1000);
    setTimeout(() => {
      this.notificationService.success('All steps completed!', {
        title: 'Process Complete'
      });
    }, 2000);
  }

  // Example 12: Clear all notifications
  clearAllNotifications() {
    this.notificationService.clearAll();
  }

  // Example 13: Form validation error
  showValidationError() {
    this.notificationService.warning('Please fill in all required fields correctly.', {
      title: 'Invalid Form',
      duration: 4000
    });
  }

  // Example 14: HTTP error simulation (handled by interceptor)
  // In a real component with HttpClient:
  /*
  simulateHttpError() {
    this.http.get('/api/nonexistent').subscribe({
      next: (data) => console.log(data),
      error: (error) => {
        // The error notification is automatically shown by the interceptor
        // You can add additional component-specific handling here
        console.error('Error details:', error);
      }
    });
  }
  */

  // Example 15: Success after async operation
  async performAsyncOperation() {
    try {
      // Simulate async operation
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      this.notificationService.success('Data synchronized successfully', {
        title: 'Sync Complete',
        duration: 4000
      });
    } catch (error) {
      this.notificationService.error('Failed to synchronize data', {
        title: 'Sync Error',
        duration: 6000
      });
    }
  }
}
