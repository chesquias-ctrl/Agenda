<?php

use App\Http\Controllers\AgendaController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CalendarController;
use App\Http\Controllers\EventController;
use App\Http\Controllers\NoteController;
use App\Http\Controllers\TaskController;
use Illuminate\Support\Facades\Route;

Route::redirect('/', '/login');

Route::get('/login', [AuthController::class, 'show'])->name('login');
Route::post('/login', [AuthController::class, 'login'])->name('login.post');
Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

Route::middleware('auth')->group(function () {
    Route::get('/agenda', [AgendaController::class, 'index'])->name('agenda');

    // API usada por public/js/agenda.js
    Route::prefix('api')->group(function () {
        Route::post('/calendars', [CalendarController::class, 'store']);
        Route::patch('/calendars/{calendar}', [CalendarController::class, 'update']);
        Route::delete('/calendars/{calendar}', [CalendarController::class, 'destroy']);

        Route::post('/events', [EventController::class, 'store']);
        Route::delete('/events/{event}', [EventController::class, 'destroy']);

        Route::post('/tasks', [TaskController::class, 'store']);
        Route::patch('/tasks/{task}', [TaskController::class, 'update']);
        Route::delete('/tasks/{task}', [TaskController::class, 'destroy']);

        Route::put('/notes/{date}', [NoteController::class, 'update'])->where('date', '\d{4}-\d{2}-\d{2}');
        Route::delete('/notes/{date}', [NoteController::class, 'destroy'])->where('date', '\d{4}-\d{2}-\d{2}');
    });
});
