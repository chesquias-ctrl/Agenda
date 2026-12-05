<?php

namespace App\Http\Controllers;

use App\Models\CalendarEvent;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class EventController extends Controller
{
    public function store(Request $request)
    {
        $data = $request->validate([
            'title'       => ['required', 'string', 'max:120'],
            'date'        => ['required', 'date_format:Y-m-d'],
            'start'       => ['required', 'date_format:H:i'],
            'end'         => ['required', 'date_format:H:i', 'after:start'],
            // el calendario debe existir y ser del usuario
            'calendar_id' => ['required', Rule::exists('calendars', 'id')->where('user_id', $request->user()->id)],
        ], [
            'calendar_id.required' => 'Elige o crea un calendario.',
            'calendar_id.exists'   => 'Ese calendario no existe.',
        ]);

        $event = CalendarEvent::create($data + ['user_id' => $request->user()->id]);

        return response()->json($event->only('id', 'title', 'date', 'start', 'end', 'calendar_id'), 201);
    }

    public function destroy(Request $request, CalendarEvent $event)
    {
        abort_unless($event->user_id === $request->user()->id, 403);
        $event->delete();

        return response()->json(['ok' => true]);
    }
}
