# Notification System Documentation

## Overview

A comprehensive, systematized notification feature for displaying error messages from the backend and other notifications throughout the application.

## Features

- ✅ **Four Notification Types**: Success, Error, Warning, and Info
- ✅ **Automatic Error Handling**: HTTP interceptor catches all backend errors automatically
- ✅ **Customizable**: Control duration, dismissibility, and titles
- ✅ **Auto-dismiss**: Notifications automatically disappear after a set duration
- ✅ **Manual Dismiss**: Users can manually close dismissible notifications
- ✅ **Responsive Design**: Works on mobile and desktop
- ✅ **Accessible**: Proper ARIA attributes for screen readers
- ✅ **Beautiful UI**: Color-coded with animations

## Architecture

### Components

1. **NotificationService** (`src/app/shared/services/notification.service.ts`)
   - Centralized service for managing notifications
   - Methods: `success()`, `error()`, `warning()`, `info()`
   - Auto-dismiss functionality
   - Signal-based reactivity

2. **NotificationComponent** (`src/app/shared/notification/`)
   - UI component that displays notifications
   - Fixed position at top-right
   - Slide-in animations
   - Responsive design

3. **Error Interceptor** (`src/app/shared/interceptors/error.interceptor.ts`)
   - Automatically catches HTTP errors
   - Converts status codes to user-friendly messages
   - Displays errors via NotificationService

4. **Models** (`src/app/shared/models/notification.model.ts`)
   - TypeScript interfaces and enums
   - Type safety across the system

## Usage

### Basic Usage

Inject the `NotificationService` into any component:

```typescript
import { inject } from '@angular/core';
import { NotificationService } from './shared/services/notification.service';

export class MyComponent {
  private notificationService = inject(NotificationService);

  showSuccess() {
    this.notificationService.success('Operation completed successfully!');
  }

  showError() {
    this.notificationService.error('Something went wrong!');
  }

  showWarning() {
    this.notificationService.warning('Please be careful!');
  }

  showInfo() {
    this.notificationService.info('Here is some information.');
  }
}
```

### With Options

```typescript
this.notificationService.success('User created successfully', {
  title: 'Success',
  duration: 5000,        // 5 seconds (default)
  dismissible: true      // Can be manually closed (default)
});

this.notificationService.error('Failed to save data', {
  title: 'Error',
  duration: 8000,        // Errors typically stay longer
  dismissible: true
});

// Persistent notification (no auto-dismiss)
this.notificationService.info('Please read this carefully', {
  title: 'Important',
  duration: 0,           // Won't auto-dismiss
  dismissible: true      // But can be manually closed
});
```

### HTTP Errors

HTTP errors are **automatically handled** by the error interceptor. No additional code needed!

When an HTTP request fails, the interceptor:
1. Catches the error
2. Determines the appropriate error message based on status code
3. Displays it as an error notification
4. Re-throws the error for component-level handling if needed

```typescript
// In your component
this.http.post('/api/users', userData).subscribe({
  next: (response) => {
    this.notificationService.success('User created!');
  },
  error: (error) => {
    // Error notification is already displayed by interceptor
    // Add any additional component-specific error handling here
  }
});
```

### Error Status Codes Handled

| Status Code | Message |
|------------|---------|
| 0 | Unable to connect to the server |
| 400 | Invalid request data |
| 401 | Not authorized - please log in |
| 403 | No permission to access resource |
| 404 | Resource not found |
| 422 | Validation error |
| 500 | Internal server error |
| 503 | Service temporarily unavailable |

## Customization

### Change Default Duration

In `notification.service.ts`, modify:

```typescript
private defaultDuration = 5000; // Change to your preferred duration
```

### Styling

Edit `notification.css` to customize:
- Colors (success, error, warning, info)
- Size and positioning
- Animations
- Responsive breakpoints

### Icons

In `notification.ts`, modify the `getIcon()` method to use different icons or icon libraries.

## Component Integration

The notification component is already integrated at the app level in `app.html`:

```html
<app-notification />
<router-outlet />
```

This ensures notifications are displayed globally across all routes.

## Example: Login Component

The login component demonstrates best practices:

```typescript
export class Login {
  private notificationService = inject(NotificationService);

  onSubmit() {
    if (this.loginForm.valid) {
      this.http.post(url, data).subscribe({
        next: (response) => {
          this.notificationService.success('Login successful!', {
            title: 'Welcome back!',
            duration: 3000
          });
        },
        error: (error) => {
          // Error already shown by interceptor
        }
      });
    } else {
      this.notificationService.warning('Please fill all fields', {
        title: 'Invalid Form'
      });
    }
  }
}
```

## Best Practices

1. **Use Appropriate Types**
   - Success: Completed actions (save, update, delete)
   - Error: Failed operations or validation errors
   - Warning: Cautionary messages, incomplete forms
   - Info: General information, tips, updates

2. **Set Appropriate Durations**
   - Success: 3-5 seconds
   - Error: 6-8 seconds (users need more time to read)
   - Warning: 5-7 seconds
   - Info: 4-6 seconds

3. **Write Clear Messages**
   - Be specific about what happened
   - Suggest next steps when applicable
   - Keep messages concise but informative

4. **Avoid Notification Spam**
   - Don't show multiple notifications for the same event
   - Debounce frequent operations
   - Use `clearAll()` when navigating away if needed

## API Reference

### NotificationService Methods

#### `success(message: string, options?: NotificationOptions): void`
Display a success notification.

#### `error(message: string, options?: NotificationOptions): void`
Display an error notification.

#### `warning(message: string, options?: NotificationOptions): void`
Display a warning notification.

#### `info(message: string, options?: NotificationOptions): void`
Display an info notification.

#### `remove(id: string): void`
Remove a specific notification by ID.

#### `clearAll(): void`
Clear all notifications.

#### `getNotifications(): Signal<Notification[]>`
Get all current notifications as a readonly signal.

### NotificationOptions Interface

```typescript
interface NotificationOptions {
  title?: string;         // Optional title
  duration?: number;      // Duration in ms (0 = no auto-dismiss)
  dismissible?: boolean;  // Can be manually closed (default: true)
}
```

## Testing

To test the notification system:

1. **Success**: Submit a valid form
2. **Error**: Trigger an HTTP error (wrong endpoint, server down)
3. **Warning**: Submit an invalid form
4. **Info**: Add info notifications for user guidance

## Troubleshooting

**Notifications not showing:**
- Ensure `NotificationComponent` is imported in `app.ts`
- Check that `<app-notification />` is in `app.html`
- Verify the service is injected correctly

**HTTP errors not caught:**
- Confirm `errorInterceptor` is provided in `app.config.ts`
- Check that `withInterceptors([errorInterceptor])` is added to `provideHttpClient`

**Styling issues:**
- Check for CSS conflicts
- Verify Tailwind or other CSS frameworks aren't overriding styles
- Adjust z-index if notifications are hidden behind other elements

## Future Enhancements

Possible improvements:
- Add sound notifications
- Support for action buttons in notifications
- Notification history/log
- Toast stacking limits
- Position customization (top-left, bottom-right, etc.)
- Custom templates for notifications
- Animation customization
