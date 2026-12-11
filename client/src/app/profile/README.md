# Student Profile Feature

## Overview
The Student Profile feature allows students to manage their account settings, set score goals, and connect with study communities.

## Features

### 1. Profile Management (Profile Info Tab)
- **Profile Picture**: Students can upload a profile picture (JPG, PNG, GIF - max 2MB)
- **Personal Information**: Update full name, email, school name, city, and country
- **WhatsApp Study Groups**: Quick links to join exam-specific WhatsApp discussion groups
  - JAMB 2026 Preparation
  - WAEC Study Group
  - NECO Prep Community

### 2. Security (Security Tab)
- **Change Password**: Students can reset their password by providing:
  - Current password
  - New password (minimum 6 characters)
  - Password confirmation with validation

### 3. Score Goals (Score Goals Tab)
- **Create Score Goals**: Students can set target scores for each exam type
  - Select exam type (JAMB, WAEC, or NECO)
  - Add subjects they're preparing for
  - Set individual target scores for each subject
  - Automatic calculation of total target score
- **View Existing Goals**: Display all saved score goals with breakdown by subject
- **Delete Goals**: Remove obsolete or completed goals
- **Purpose**: Helps students stay motivated and track progress toward their goals

## Technical Implementation

### Components
- **Location**: `src/app/profile/`
- **Files**:
  - `profile.ts` - Component logic
  - `profile.html` - Template
  - `profile.css` - Styles

### Navigation
- **Route**: `/profile`
- **Access**: Protected by `authGuard` (authenticated users only)
- **Links**: 
  - Desktop: User avatar/name in navbar
  - Mobile: User info section and "My Profile" menu item

### Data Storage
- **Profile Data**: Saved to backend via UserService
- **Score Goals**: Currently stored in localStorage with key format: `scoreGoals_{userId}`
  - Future enhancement: Create backend API to persist score goals

### Services Used
- `UserService`: Profile updates, password changes
- `NotificationService`: User feedback for actions

### Models
- Extended `User` interface with `profile_image_url` field
- New `ScoreGoal` and `SubjectGoal` interfaces

## User Experience

### Design Pattern
Follows the existing project design with:
- Tailwind CSS styling
- Responsive design (mobile and desktop)
- Tab-based navigation for organized content
- Primary color scheme matching the app
- Form validation with error messages
- Loading states for async operations

### Responsive Behavior
- Mobile: Stacked layout, full-width forms
- Desktop: Grid layout for WhatsApp groups, two-column forms

## Future Enhancements
1. Backend API for score goals persistence
2. Progress tracking toward goals on dashboard
3. Goal completion notifications
4. Profile image upload to backend storage
5. Email verification workflow
6. Social media integration for profile
