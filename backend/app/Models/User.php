<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable, HasApiTokens;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'full_name',
        'email',
        'phone_number',
        'password',
        'role',
        'school_name',
        'year_of_birth',
        'city',
        'country',
        'leaderboard_rank',
        'exam_type',
        'device_token',
        'platform'
    ];

    /**
     * The attributes that should be    hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }


    public function test(): HasMany  {
        return $this->hasMany(Test::class);
    }

    public function question(): HasMany  {
        return $this->hasMany(Question::class);
    }

    public function score_history(): HasMany
    {
        return $this->hasMany(ScoreHistory::class);
    }

  

    public function social_share(): HasMany
    {
        return $this->hasMany(SocialShare::class);
    }
}
