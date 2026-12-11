<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Test extends Model
{
    protected $fillable = [
        'user_id',
        'exam_type',
        'subjects',
        'total_questions',
        'questions_answered',
        'duration_minutes',
        'correct_answers',
        'wrong_answers',
        'score',
        'percentage',       
        'completed_at'
    ];

    protected $casts = [
        'subjects' => 'array',
        'completed_at' => 'datetime'
    ];

    public function user() : BelongsTo {
        return $this->belongsTo(User::class);
    }

    public function test_question(): HasMany {
        return $this->hasMany(TestQuestion::class);
    }

    public function score_history(): HasOne
    {
        return $this->hasOne(ScoreHistory::class);
    }

    public function social_share(): HasMany
    {
        return $this->hasMany(SocialShare::class);
    }
}
