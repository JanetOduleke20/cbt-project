<?php

namespace App\Http\Controllers;

use App\Models\Question;
use App\Models\ScoreHistory;
use App\Models\Test;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

use function Symfony\Component\Clock\now;

class TestController extends Controller
{
    public function recordTest(Request $request) {
        $request->validate([
            'exam_type' => 'required',
            'subjects' => 'required',
            'duration_minutes' => 'required',
            'total_questions' => 'required',
            'questions_answered' => 'required',
            'correct_answers' => 'required',
            'wrong_answers' => 'required',
            'score' => 'required',
            'percentage' => 'required',
        ]);            

        // Create test record
        $test = Test::create([
            'exam_type' => $request->exam_type,
            'subjects' => json_encode($request->subjects),
            'duration_minutes' => $request->duration_minutes,
            'total_questions' => $request->total_questions,
            'questions_answered' => $request->questions_answered,
            'correct_answers' => $request->correct_answers,
            'wrong_answers' => $request->wrong_answers,
            'score' => $request->score,
            'percentage' => $request->percentage,
            'completed_at' => now(),
            'user_id' => $request->user_id
        ]);

        // Create score history record
        ScoreHistory::create([
            'user_id' => $request->user_id,
            'test_id' => $test->id,
            'score' => $request->score,
            'percentage' => $request->percentage
        ]);

        // Update leaderboard rankings
        $this->updateLeaderboardRankings();

        return response()->json(['status' => true, 'message' => 'Test recorded. Good job, champ!']);
    }

    /**
     * Update leaderboard rankings for all users based on their average scores
     */
    private function updateLeaderboardRankings()
    {
        // Calculate average score for each user who has taken tests
        $userAverages = User::select('users.id')
            ->selectRaw('AVG(score_histories.percentage) as avg_score')
            ->join('score_histories', 'users.id', '=', 'score_histories.user_id')
            ->groupBy('users.id')
            ->orderByDesc('avg_score')
            ->get();

            

        // Assign ranks based on average scores
        $rank = 1;
        foreach ($userAverages as $userAverage) {
            User::where('id', $userAverage->id)
                ->update(['leaderboard_rank' => $rank]);
            $rank++;
        }

        // Set rank to null for users who haven't taken any tests
        User::whereDoesntHave('score_history')
            ->update(['leaderboard_rank' => null]);
    }

    /**
     * Get leaderboard data showing top users by average score
     */
    public function getLeaderboard(Request $request)
    {
        $limit = $request->query('limit', 100); // Default to top 100

        $leaderboard = User::select('users.id', 'users.full_name', 'users.leaderboard_rank')
            ->selectRaw('AVG(score_histories.percentage) as avg_score')
            ->selectRaw('COUNT(score_histories.id) as total_tests')
            ->join('score_histories', 'users.id', '=', 'score_histories.user_id')
            ->whereNotNull('users.leaderboard_rank')
            ->groupBy('users.id', 'users.full_name', 'users.leaderboard_rank')
            ->havingRaw('AVG(score_histories.percentage) > 0')
            ->orderBy('users.leaderboard_rank')
            ->limit($limit)
            ->get();

        return response()->json([
            'status' => true,
            'leaderboard' => $leaderboard
        ]);
    }
}
