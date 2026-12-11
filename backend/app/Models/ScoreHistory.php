<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ScoreHistory extends Model
{
    protected $fillable = [ 
        'user_id',
        'test_id',
        'score',
        'percentage'
    ];

    public function test() : BelongsTo {
        return $this->belongsTo(Test::class);
    }

    public function user() : BelongsTo {
        return $this->belongsTo(User::class);
    }
}
