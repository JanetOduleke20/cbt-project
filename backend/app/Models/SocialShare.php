<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SocialShare extends Model
{
    protected $fillable = [
        'user_id',
        'test_id',
        'platform',
        'shared_at'
    ];

    protected function user() : BelongsTo {
        return $this->belongsTo(User::class);
    }

    protected function test() : BelongsTo {
        return $this->belongsTo(User::class);
    }
}
