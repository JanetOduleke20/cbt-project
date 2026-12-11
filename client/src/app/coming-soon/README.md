# Coming Soon Component

A reusable component to display "Coming Soon" messages for features that are not yet available.

## Features
- Beautiful, minimalistic design matching the app's design system
- Animated icon with decorative elements
- Customizable feature name and message
- Optional back button with configurable route
- Fully responsive

## Usage

### 1. Import the component
```typescript
import { ComingSoon } from '../coming-soon/coming-soon';

@Component({
  selector: 'app-your-component',
  imports: [ComingSoon, ...],
  // ...
})
```

### 2. Use in template

#### Basic usage (with defaults):
```html
<app-coming-soon></app-coming-soon>
```

#### Custom feature name and message:
```html
<app-coming-soon 
  featureName="Study Mode" 
  message="This feature will be available soon. Check later">
</app-coming-soon>
```

#### Custom back route:
```html
<app-coming-soon 
  featureName="Advanced Analytics" 
  message="We're building something amazing for you"
  backRoute="/admin">
</app-coming-soon>
```

#### Without back button:
```html
<app-coming-soon 
  featureName="Premium Features" 
  [showBackButton]="false">
</app-coming-soon>
```

## Props

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `featureName` | string | 'This feature' | Name of the feature being developed |
| `message` | string | 'will be available soon. Check later' | Custom message to display |
| `showBackButton` | boolean | true | Whether to show the back to dashboard button |
| `backRoute` | string | '/dashboard' | Route to navigate when back button is clicked |

## Example Implementation

See [study.html](../study/study.html) for a complete example of how the coming soon component is used to temporarily replace a feature page.

To re-enable the original feature:
1. Comment out the `<app-coming-soon>` component
2. Uncomment the original feature code
