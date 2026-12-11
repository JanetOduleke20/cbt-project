import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../services/notification.service';
import { Notification } from '../models/notification.model';

@Component({
  selector: 'app-notification',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notification.html',
  styleUrl: './notification.css'
})
export class NotificationComponent {
  private notificationService = inject(NotificationService);
  
  notifications = this.notificationService.getNotifications();

  /**
   * Dismiss a notification
   */
  dismiss(notification: Notification): void {
    if (notification.dismissible) {
      this.notificationService.remove(notification.id);
    }
  }

  /**
   * Get icon for notification type
   */
  getIcon(type: string): string {
    switch (type) {
      case 'success':
        return '✓';
      case 'error':
        return '✕';
      case 'warning':
        return '⚠';
      case 'info':
        return 'ℹ';
      default:
        return '';
    }
  }
}
