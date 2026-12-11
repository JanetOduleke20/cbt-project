# Percentage Calculation Bug Analysis

## Problem
A student is showing an average score of **17933%** instead of a valid percentage (0-100%).

## Root Cause Analysis

### Frontend Calculation (Confirmed Correct)
All test components (WAEC, JAMB, NECO) calculate percentage correctly:
```typescript
const percentage = Math.round((score / totalQuestions) * 100);
```
Example: If score=15 and totalQuestions=20: `(15/20) * 100 = 75%` ✓

### Where the Bug Could Be

#### 1. **Backend avg_score Calculation (MOST LIKELY)**
The backend might be:
- **Summing** all test percentages instead of **averaging** them
- Example: If a student took 100 tests averaging 75%, the sum would be 7500, then if displayed with %, it becomes 7500%

**What to check in backend:**
- Look for the leaderboard query that calculates `avg_score`
- It should be: `AVG(percentage)` NOT `SUM(percentage)`
- Check if the backend is storing percentage as 0.75 (decimal) vs 75 (integer)

#### 2. **Individual Test Percentage Storage**
Less likely, but check if:
- Some tests have percentage stored as raw score instead of percentage
- Data migration issues where old data has different format

#### 3. **Frontend Display Issues**
- If backend returns `avg_score` as a decimal (0.75) but frontend multiplies by 100, 
  then appends %, it would show 75%%
- But this doesn't explain 17933%

## Frontend Fixes Applied

### 1. Dashboard Average Score
**File**: `src/app/dashboard/dashboard.ts`
```typescript
getAverageScore(): number {
    if (this.recentTests.length === 0) return 0;
    const sum = this.recentTests.reduce((acc, test) => acc + (test.percentage || 0), 0);
    const average = Math.round(sum / this.recentTests.length);
    // Ensure average doesn't exceed 100%
    return Math.min(average, 100);
}
```

### 2. Test History Average Score  
**File**: `src/app/test-history/test-history.ts`
```typescript
getAverageScore(): number {
    if (this.allTestHistory.length === 0) return 0;
    const sum = this.allTestHistory.reduce((acc, test) => acc + (test.percentage || 0), 0);
    const average = Math.round(sum / this.allTestHistory.length);
    // Ensure average doesn't exceed 100%
    return Math.min(average, 100);
}
```

### 3. Leaderboard Score Display
**File**: `src/app/leaderboard/leaderboard.ts`
```typescript
getScore(entry: LeaderboardEntry): number {
    const score = parseFloat(entry.avg_score) || 0;
    // If the score seems to be a sum rather than an average (> 100), 
    // it needs to be fixed on the backend, but cap it at 100 for display
    return Math.min(score, 100);
}
```

## Backend Investigation Required

### Database Queries to Run

1. **Check individual test percentages:**
```sql
SELECT user_id, exam_type, percentage, score, total_questions 
FROM test_history 
WHERE user_id = [problematic_user_id]
ORDER BY completed_at DESC;
```

Expected: `percentage` values should be 0-100

2. **Check leaderboard calculation:**
```sql
SELECT user_id, AVG(percentage) as avg_score, COUNT(*) as total_tests
FROM test_history
WHERE user_id = [problematic_user_id]
GROUP BY user_id;
```

Expected: `avg_score` should be 0-100

3. **Find anomalous data:**
```sql
SELECT user_id, percentage, score, total_questions
FROM test_history
WHERE percentage > 100 OR percentage < 0;
```

### Backend Code to Check

1. **Leaderboard endpoint** - Look for queries like:
```python
# WRONG (will sum all percentages):
SELECT user_id, SUM(percentage) as avg_score FROM test_history GROUP BY user_id

# CORRECT (will average percentages):
SELECT user_id, AVG(percentage) as avg_score FROM test_history GROUP BY user_id
```

2. **Test result submission** - Ensure percentage is calculated correctly:
```python
percentage = (correct_answers / total_questions) * 100
```

## Testing the Fix

1. Check the leaderboard - all scores should now be capped at 100
2. Check dashboard average - should never exceed 100%
3. Check test history average - should never exceed 100%
4. Individual test percentages in test history should still show correct values

## Permanent Solution

**The frontend caps are temporary workarounds.** The real fix must be in the backend:

1. Fix the leaderboard avg_score calculation to use AVG() not SUM()
2. Clean up corrupted data in the database
3. Add database constraints: `CHECK (percentage >= 0 AND percentage <= 100)`
4. Add backend validation before saving test results

## Data Cleanup Script (Backend)

If the issue is confirmed to be SUM instead of AVG in leaderboard:

```sql
-- Update leaderboard_rank or recalculate on the fly
-- The avg_score should be recalculated properly using AVG()
```

The student with 17933% likely has ~179 tests with average of 100%, or many tests that were counted/summed incorrectly.
