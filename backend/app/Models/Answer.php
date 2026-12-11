<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Answer extends Model
{
    protected $fillable = [
        'test_question_id',
        'selected_option_id',
        'is_correct',
        'marks_awarded'
    ];

    protected function test_question() : BelongsTo {
        return $this->belongsTo(TestQuestion::class);
    }

    protected function option() : BelongsTo {
        return $this->belongsTo(Option::class);
    }

    protected function user() : BelongsTo {
        return $this->belongsTo(User::class);
    }
}
