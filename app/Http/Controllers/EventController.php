<?php

namespace App\Http\Controllers;

use App\Models\CalendarEvent;
use Illuminate\Http\Request;

class EventController extends Controller
{
    public function store(Request $request)
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:120'],
            'date'  => ['required', 'date_format:Y-m-d'],
            'start' => ['required', 'date_format:H:i'],
            'end'   => ['required', 'date_format:H:i', 'after:start'],
            'cal'   => ['required', 'in:profundo,compromisos,rutinas,admin'],
        ]);

        $event = CalendarEvent::create($data + ['user_id' => $request->user()->id]);

        return response()->json($event->only('id', 'title', 'date', 'start', 'end', 'cal'), 201);
    }

    public function destroy(Request $request, CalendarEvent $event)
    {
        abort_unless($event->user_id === $request->user()->id, 403);
        $event->delete();

        return response()->json(['ok' => true]);
    }
}
