<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class TestQuestion extends Model
{
    protected $fillable = [
        'test_id',
        'question_id'  
    ];

    protected function test() : BelongsTo {
        return $this->belongsTo(Test::class);
    }

    protected function question() : BelongsTo {
        return $this->belongsTo(Question::class);
    }

    protected function answer(): HasOne
    {
        return $this->hasOne(Answer::class);
    }
}
