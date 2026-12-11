# Test Selection Feature

## Overview

A comprehensive test-taking system allowing users to practice for different Nigerian examination types: JAMB CBT, WAEC, and NECO.

## Components

### 1. Test Selection Page (`/test-selection`)
- **Location**: `src/app/test-selection/`
- **Purpose**: Main landing page where users choose which test they want to take
- **Features**:
  - Visual cards for each exam type (JAMB, WAEC, NECO)
  - Single selection mode (only one test can be selected at a time)
  - Color-coded design for each exam type:
    - JAMB: Blue gradient
    - WAEC: Green gradient
    - NECO: Purple gradient
  - Displays test information (duration, number of questions, subjects)
  - Fixed "Start Test" button at bottom (responsive on mobile)
  - Smooth animations and hover effects

### 2. JAMB CBT Test Page (`/test/jamb`)
- **Location**: `src/app/jamb-test/`
- **Features**:
  - 2-hour timer (7200 seconds)
  - 180 questions (configurable)
  - Multiple subjects support
  - Question navigator panel
  - Progress tracking
  - Auto-submit when time runs out
  - Exit confirmation modal

### 3. WAEC Test Page (`/test/waec`)
- **Location**: `src/app/waec-test/`
- **Features**:
  - 3-hour timer (10800 seconds)
  - 60 questions (configurable)
  - Multiple subjects support
  - Green-themed UI
  - Question navigator panel
  - Progress tracking

### 4. NECO Test Page (`/test/neco`)
- **Location**: `src/app/neco-test/`
- **Features**:
  - 3-hour timer (10800 seconds)
  - 60 questions (configurable)
  - Multiple subjects support
  - Purple-themed UI
  - Question navigator panel
  - Progress tracking

## Design Patterns

### Responsive Design
- Mobile-first approach
- Fixed bottom button for mobile devices
- Responsive grid layouts
- Collapsible navigation on test pages

### Color Coding
Each test type has its own color scheme for easy identification:
- **JAMB**: Blue (`blue-500` to `blue-700`)
- **WAEC**: Green (`green-500` to `green-700`)
- **NECO**: Purple (`purple-500` to `purple-700`)

### User Flow
1. User navigates to `/test-selection`
2. Clicks on one of the three exam cards
3. Card is highlighted with selection indicator
4. "Start Test" button becomes active
5. User clicks "Start Test"
6. Redirected to the specific test page (`/test/jamb`, `/test/waec`, or `/test/neco`)
7. Takes the test with timer running
8. Can navigate between questions
9. Submits test or auto-submits when time runs out

## Key Features

### Test Selection Component
```typescript
// Single selection with signals
selectedTest = signal<string | null>(null);

selectTest(testId: string): void {
  this.selectedTest.set(testId);
}

startTest(): void {
  const selected = this.testOptions.find(test => test.id === this.selectedTest());
  if (selected) {
    this.router.navigate([selected.route]);
  }
}
```

### Test Components Common Features
- **Timer**: Countdown timer with auto-submit
- **Question Navigation**: Grid-based navigator showing answered/unanswered questions
- **Progress Bar**: Visual progress indicator
- **Answer Selection**: Single choice answers with visual feedback
- **Exit Modal**: Confirmation before leaving test
- **Responsive Layout**: 3-column layout on desktop, stacked on mobile

## Navigation Integration

The test selection feature is integrated throughout the app:

1. **Home Page**: "Take a Practice Test" button in hero section
2. **Navbar**: "Take a Test" link in main navigation (desktop & mobile)
3. **Direct Routes**: Accessible via URL paths

## Routes

```typescript
{path: 'test-selection', component: TestSelection, title: 'Take a Test'},
{path: 'test/jamb', component: JambTest, title: 'JAMB CBT Practice Test'},
{path: 'test/waec', component: WaecTest, title: 'WAEC Practice Test'},
{path: 'test/neco', component: NecoTest, title: 'NECO Practice Test'}
```

## Future Enhancements

### Suggested Improvements
1. **Results Page**: Display score and correct answers after submission
2. **Subject Selection**: Allow users to choose specific subjects before starting
3. **Question Bank Integration**: Connect to backend API for real questions
4. **Progress Persistence**: Save progress if user accidentally exits
5. **Performance Analytics**: Track time per question, accuracy by subject
6. **Review Mode**: Allow users to review their answers before submission
7. **Bookmark Questions**: Flag difficult questions for later review
8. **Pause Functionality**: Allow users to pause the test
9. **Dark Mode**: Add dark theme option for test interface
10. **Accessibility**: Enhanced keyboard navigation and screen reader support

## Styling

All components use Tailwind CSS with the existing design system:
- Consistent spacing and padding
- Rounded corners (`rounded-xl`, `rounded-2xl`)
- Shadow effects for depth
- Smooth transitions and animations
- Color gradients for visual appeal

## Data Structure

### Test Options
```typescript
interface TestOption {
  id: string;              // 'jamb', 'waec', 'neco'
  name: string;            // Short name
  fullName: string;        // Full display name
  description: string;     // Test description
  icon: string;            // Emoji icon
  subjects: string[];      // Available subjects
  duration: string;        // Human-readable duration
  questions: number;       // Number of questions
  route: string;           // Navigation route
  color: string;           // Tailwind gradient classes
  bgGradient: string;      // Background gradient
}
```

### Question Structure
```typescript
interface Question {
  id: number;
  subject: string;
  question: string;
  options: Array<{
    id: string;           // 'A', 'B', 'C', 'D'
    text: string;
  }>;
  correctAnswer: string;  // 'A', 'B', 'C', or 'D'
}
```

## Usage Example

### Starting a Test
```typescript
// From anywhere in the app
this.router.navigate(['/test-selection']);

// Or directly to a specific test
this.router.navigate(['/test/jamb']);
```

### Customizing Questions
Edit the `questions` array in each test component:
```typescript
questions = [
  {
    id: 1,
    subject: 'Mathematics',
    question: 'What is 2 + 2?',
    options: [
      { id: 'A', text: '3' },
      { id: 'B', text: '4' },
      { id: 'C', text: '5' },
      { id: 'D', text: '6' }
    ],
    correctAnswer: 'B'
  },
  // Add more questions...
];
```

## Testing

To test the feature:
1. Navigate to home page
2. Click "Take a Practice Test"
3. Select JAMB, WAEC, or NECO
4. Click "Start Test"
5. Answer questions using the interface
6. Test navigation, timer, and submission

## Accessibility

- ARIA labels on interactive elements
- Keyboard navigation support
- High contrast ratios for text
- Focus indicators on interactive elements
- Responsive touch targets (minimum 44px)

## Browser Support

Tested and working on:
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)
