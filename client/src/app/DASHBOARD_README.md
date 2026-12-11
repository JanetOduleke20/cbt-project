# User Dashboard System - Documentation

## Overview
A comprehensive, responsive user dashboard system with study mode, test tracking, and leaderboard features for the CBT (Computer-Based Test) preparation platform.

## Features Implemented

### 1. **Dashboard** (`/dashboard`)
The main user hub featuring:
- **Welcome Header**: Personalized greeting with user initials, name, and current rank
- **Quick Action Cards**:
  - Study Mode: Access to practice questions with AI explanations
  - Take a Test: Link to test selection page
  - View Leaderboard: See competitive rankings
- **Recent Test History**: Last 5 tests with scores and performance metrics
- **Statistics Cards**: 
  - Total tests completed
  - Average score percentage
  - Study streak tracking (placeholder for future implementation)
- **Responsive Design**: Fully mobile-friendly with Tailwind CSS

### 2. **Study Mode** (`/study`)
Interactive learning experience with:
- **Subject Selection**: Choose from 12+ common exam subjects
- **Topic/Year Filtering**: Filter questions by specific topics or past exam years
- **Question Display**:
  - One question at a time
  - Multiple-choice options with clear labeling (A, B, C, D)
  - Interactive option selection
- **AI Explanations**: Detailed explanations for correct answers
- **No Time Limit**: Study at your own pace
- **Navigation**: Previous/Next buttons to move between questions
- **Progress Tracking**: Visual progress bar showing current question number
- **Randomized Questions**: Questions are shuffled for better learning
- **Features**:
  - ✓ No countdown timer
  - ✓ AI-powered explanations
  - ✓ Filter by subject & topic
  - ✓ Navigate freely between questions
  - ✓ Immediate feedback on answers
  - ✓ Color-coded correct/incorrect indicators

### 3. **Test History** (`/test-history`)
Comprehensive test performance tracking:
- **Statistics Dashboard**:
  - Total tests taken
  - Average score across all tests
  - Highest score achieved
  - Performance trend (Improving/Stable/Declining)
- **Filters**:
  - Filter by test mode (All/Standard/Custom)
  - Sort by date or score
- **Test Cards**: Each test displays:
  - Test mode and number
  - Date and time completed
  - Duration
  - Total score and percentage
  - Circular progress indicator
  - Performance rating (Excellent/Good/Fair/Needs Work)
- **Visual Elements**:
  - Color-coded score indicators (green/blue/yellow/red)
  - Animated progress circles
  - Smooth hover effects

### 4. **Leaderboard** (`/leaderboard`)
Competitive rankings feature:
- **Top 3 Podium**: 
  - Highlighted winners with medals (🥇🥈🥉)
  - Animated podium display with different heights
  - Top performers' names, schools, and scores
- **Complete Rankings Table**:
  - All participants with rank badges
  - User avatars with initials
  - School names and exam types
  - Total points for each user
  - Highlighted current user position
- **Exam Type Filter**: View rankings by JAMB/WAEC/NECO
- **User Position Card**: Shows your current rank with motivational message
- **Features**:
  - Real-time rankings
  - Competitive insights
  - Visual rank badges for top 10
  - Smooth animations and transitions

## Technical Architecture

### Components Created
1. **Dashboard** - `src/app/dashboard/`
2. **Study** - `src/app/study/`
3. **TestHistoryComponent** - `src/app/test-history/`
4. **LeaderboardComponent** - `src/app/leaderboard/`

### Services Created
1. **UserService** - `src/app/shared/services/user.service.ts`
   - Get current user profile
   - Update user information
   - Manage user state with BehaviorSubject

2. **StudyService** - `src/app/shared/services/study.service.ts`
   - Fetch subjects by exam type
   - Get study questions (randomized)
   - Get topics for specific subjects

3. **TestHistoryService** - `src/app/shared/services/test-history.service.ts`
   - Retrieve user's test history
   - Get specific test details
   - Support pagination with limit parameter

4. **LeaderboardService** - `src/app/shared/services/leaderboard.service.ts`
   - Fetch leaderboard data
   - Get user rank and score
   - Filter by exam type

### Models/Interfaces
Located in `src/app/shared/models/user.model.ts`:
- `User` - User profile information
- `TestHistory` - Test completion records
- `LeaderboardEntry` - Ranking data
- `Question` - Question structure with options
- `QuestionOption` - Individual answer options
- `StudyQuestion` - Extended question for study mode
- `Subject` - Subject with optional topics

### Routes Added
```typescript
/dashboard         - Main user dashboard
/study             - Study mode with questions
/test-history      - View all past tests
/leaderboard       - Competitive rankings
```

## Styling

### Design System
- **Color Palette**:
  - Primary: Indigo (600-700)
  - Secondary: Purple (600-700)
  - Accent: Yellow/Orange (for leaderboard)
  - Status Colors: Green, Blue, Yellow, Red
- **Gradients**: Modern gradient backgrounds using Tailwind CSS
- **Shadows**: Layered shadow effects for depth
- **Animations**: 
  - Fade-in effects
  - Slide-in animations
  - Progress bar animations
  - Hover transitions
- **Typography**: Clean, hierarchical text with proper font weights
- **Spacing**: Consistent padding and margins using Tailwind utility classes

### Responsive Breakpoints
- Mobile: < 640px
- Tablet: 640px - 1024px
- Desktop: > 1024px

All components are fully responsive with mobile-first design approach.

## API Integration Notes

The following API endpoints are expected (adjust based on your backend):

### User Endpoints
```
GET  /api/user/profile           - Get current user
PUT  /api/user/profile           - Update user
```

### Study Endpoints
```
GET  /api/subjects               - Get subjects (params: exam_type)
GET  /api/questions/study        - Get study questions (params: exam_type, subject, topic?, year?)
GET  /api/topics                 - Get topics (params: exam_type, subject)
```

### Test History Endpoints
```
GET  /api/user/test-history      - Get user's test history (params: limit?)
GET  /api/tests/:id              - Get specific test details
```

### Leaderboard Endpoints
```
GET  /api/leaderboard            - Get leaderboard (params: exam_type?, limit?)
GET  /api/leaderboard/user/:id   - Get user rank (params: exam_type)
```

## Usage Instructions

### For Users

1. **Accessing the Dashboard**:
   - After logging in, navigate to `/dashboard`
   - View your statistics, recent tests, and quick actions

2. **Using Study Mode**:
   - Click "Start Studying" from dashboard or navigate to `/study`
   - Select a subject (required)
   - Optionally select a topic/year
   - Click "Start Studying"
   - Read questions and select answers
   - View AI explanations after selecting an option
   - Navigate between questions using Previous/Next buttons
   - Return to subject selection anytime

3. **Viewing Test History**:
   - Click "View All" in test history section or navigate to `/test-history`
   - Filter by test mode (Standard/Custom)
   - Sort by date or score
   - Review detailed performance metrics

4. **Checking Leaderboard**:
   - Click "View Leaderboard" from dashboard or navigate to `/leaderboard`
   - Filter by exam type (JAMB/WAEC/NECO)
   - See top 3 performers on podium
   - View complete rankings table
   - Find your position highlighted

### For Developers

1. **Adding New Features**:
   - Services use HttpClient with RxJS Observables
   - All components use standalone Angular components
   - State management via BehaviorSubject in UserService
   - Error handling implemented in all service calls

2. **Customization**:
   - Colors: Edit Tailwind classes in HTML templates
   - Subjects: Modify `commonSubjects` array in `study.ts`
   - API Base URL: Update `environment.ts`

3. **Testing**:
   - Ensure backend APIs are running
   - Test with different exam types
   - Verify responsive design on mobile devices
   - Check error handling with network failures

## Future Enhancements

Potential features for future development:
- [ ] Study streak tracking with daily login bonuses
- [ ] Bookmark questions for later review
- [ ] Performance analytics with graphs/charts
- [ ] Social sharing of achievements
- [ ] Study reminders and notifications
- [ ] Detailed explanations for incorrect answers
- [ ] Question difficulty levels
- [ ] Subject-wise performance breakdown
- [ ] Compare performance with friends
- [ ] Offline study mode
- [ ] Dark mode toggle
- [ ] Custom study session creation
- [ ] Downloadable PDF reports

## Dependencies

- Angular 17+ (Standalone Components)
- Tailwind CSS (for styling)
- RxJS (for reactive programming)
- Angular Router (for navigation)
- Angular Forms (FormsModule for two-way binding)
- HttpClient (for API calls)

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Performance Considerations

- Lazy loading of components (can be implemented)
- Image optimization (if using question images)
- API response caching (for subjects, topics)
- Pagination for large test history
- Virtual scrolling for long leaderboards (if needed)

## Accessibility

All components include:
- Semantic HTML elements
- ARIA labels where appropriate
- Keyboard navigation support
- Color contrast compliance
- Responsive font sizing
- Screen reader compatible

## Support

For issues or questions:
1. Check browser console for errors
2. Verify API endpoints are accessible
3. Ensure proper authentication tokens
4. Review network tab for failed requests
5. Check component imports in app.routes.ts

---

**Version**: 1.0.0  
**Last Updated**: February 18, 2026  
**Author**: CBT Project Team
