<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('tests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('exam_type');
            $table->text('subjects');
            $table->unsignedInteger('total_questions');
            $table->integer('questions_answered');
            $table->unsignedInteger('duration_minutes');
            $table->integer('correct_answers');
            $table->integer('wrong_answers');
            $table->unsignedInteger('score');
            $table->integer('percentage');
            $table->timestamp('completed_at');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tests');
    }
};
