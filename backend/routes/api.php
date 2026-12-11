<?php

use App\Http\Controllers\QuestionController;
use App\Http\Controllers\SubjectController;
use App\Http\Controllers\TestController;
use App\Http\Controllers\UserController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;



Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');


Route::post('/user/register', [UserController::class, 'register']);
Route::post('/user/login', [UserController::class, 'login']);

Route::get('/questions', [QuestionController::class, 'fetchQuestions']);

Route::middleware('auth:sanctum')->prefix('user')->group(function() {
    Route::get('/profile', [UserController::class, 'getUserProfile']);
    Route::get('/test-history', [UserController::class, 'getUserTestHistory']);

    Route::post('/logout', [UserController::class, 'logout']);
});

Route::get('/subjects', [SubjectController::class, 'fetchSubjects']);


Route::post('/test-results', [TestController::class, 'recordTest']);

Route::get('/leaderboard', [TestController::class, 'getLeaderboard']);

Route::prefix('admin')->group(function() {
    Route::post('/upload-questions', [QuestionController::class, 'uploadQuestion']);
});
