import { Injectable, signal } from '@angular/core';
import { Notification, NotificationOptions, NotificationType } from '../models/notification.model';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notifications = signal<Notification[]>([]);
  private defaultDuration = 5000; // 5 seconds

  /**
   * Get all current notifications as a readonly signal
   */
  getNotifications() {
    return this.notifications.asReadonly();
  }

  /**
   * Show a success notification
   */
  success(message: string, options?: NotificationOptions): void {
    this.addNotification(NotificationType.SUCCESS, message, options);
  }

  /**
   * Show an error notification
   */
  error(message: string, options?: NotificationOptions): void {
    this.addNotification(NotificationType.ERROR, message, options);
  }

  /**
   * Show a warning notification
   */
  warning(message: string, options?: NotificationOptions): void {
    this.addNotification(NotificationType.WARNING, message, options);
  }

  /**
   * Show an info notification
   */
  info(message: string, options?: NotificationOptions): void {
    this.addNotification(NotificationType.INFO, message, options);
  }

  /**
   * Remove a specific notification by ID
   */
  remove(id: string): void {
    this.notifications.update(notifications => 
      notifications.filter(n => n.id !== id)
    );
  }

  /**
   * Clear all notifications
   */
  clearAll(): void {
    this.notifications.set([]);
  }

  /**
   * Add a notification to the list
   */
  private addNotification(
    type: NotificationType,
    message: string,
    options?: NotificationOptions
  ): void {
    const notification: Notification = {
      id: this.generateId(),
      type,
      message,
      title: options?.title,
      duration: options?.duration ?? this.defaultDuration,
      dismissible: options?.dismissible ?? true
    };

    this.notifications.update(notifications => [...notifications, notification]);

    // Auto-dismiss if duration is set
    if (notification.duration && notification.duration > 0) {
      setTimeout(() => this.remove(notification.id), notification.duration);
    }
  }

  /**
   * Generate a unique ID for notifications
   */
  private generateId(): string {
    return `notification-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  }
}
