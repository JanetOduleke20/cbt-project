<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Option extends Model
{
    protected $fillable = [
        'question_id',
        'option_text',
        'option_image_url',
        'is_correct'
    ];

    protected function question(): HasMany {
        return $this->hasMany(User::class);
    }

    protected function answer(): HasMany
    {
        return $this->hasMany(Answer::class);
    }
}
