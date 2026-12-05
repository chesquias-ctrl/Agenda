<?php

namespace App\Http\Controllers;

use App\Models\Calendar;
use App\Models\CalendarEvent;
use App\Models\DailyNote;
use App\Models\Task;

class AgendaController extends Controller
{
    public const DEFAULT_NOTE = "# Hacer espacio para pensar\n\nNo todo lo urgente merece mi mejor hora del día.\n\nPRIORIDADES DE HOY\n• \n• \n• \n\n> Una cosa a la vez. Bien hecha.";

    public function index()
    {
        $userId = auth()->id();

        $events = CalendarEvent::where('user_id', $userId)
            ->orderBy('date')->orderBy('start')
            ->get(['id', 'title', 'date', 'start', 'end', 'calendar_id']);

        $calendars = Calendar::where('user_id', $userId)
            ->orderBy('id')
            ->get(['id', 'name', 'color', 'is_focus']);

        $tasks = Task::where('user_id', $userId)
            ->orderBy('done')->orderByDesc('id')
            ->get(['id', 'title', 'meta', 'done']);

        // { 'YYYY-MM-DD': 'texto de la nota' }  (el navegador decide cuál es "hoy")
        $notes = DailyNote::where('user_id', $userId)->get()
            ->mapWithKeys(fn ($n) => [substr((string) $n->date, 0, 10) => (string) $n->body])
            ->all();

        $defaultNote = self::DEFAULT_NOTE;

        return view('agenda.index', compact('events', 'calendars', 'tasks', 'notes', 'defaultNote'));
    }
}
