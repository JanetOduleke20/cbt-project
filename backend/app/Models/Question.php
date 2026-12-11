<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Question extends Model
{
    protected $fillable = [
        'exam_type',
        'subject',
        'year',
        'instruction_text',
        'instruction_image_url',
        'question',
        'option_a',
        'option_b',
        'option_c',
        'option_d',
        'answer',
        'point',
        // 'created_by'
    ];

    protected function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    protected function option(): HasMany
    {
        return $this->hasMany(Option::class);
    }

    protected function test_question(): HasMany
    {
        return $this->hasMany(TestQuestion::class);
    }
}
