<?php

namespace App\Http\Controllers;

use App\Models\Calendar;
use App\Models\CalendarEvent;
use Illuminate\Http\Request;

class CalendarController extends Controller
{
    public function store(Request $request)
    {
        $calendar = Calendar::create($this->data($request) + ['user_id' => $request->user()->id]);

        return response()->json($this->payload($calendar), 201);
    }

    public function update(Request $request, Calendar $calendar)
    {
        abort_unless($calendar->user_id === $request->user()->id, 403);

        $calendar->update($this->data($request));

        return response()->json($this->payload($calendar));
    }

    public function destroy(Request $request, Calendar $calendar)
    {
        abort_unless($calendar->user_id === $request->user()->id, 403);

        CalendarEvent::where('calendar_id', $calendar->id)->delete();
        $calendar->delete();

        return response()->json(['ok' => true]);
    }

    private function data(Request $request): array
    {
        $data = $request->validate([
            'name'     => ['required', 'string', 'max:40'],
            'color'    => ['required', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'is_focus' => ['sometimes', 'boolean'],
        ], [
            'name.required' => 'Escribe un nombre para el calendario.',
            'color.regex'   => 'El color no es válido.',
        ]);

        return $data + ['is_focus' => false];
    }

    private function payload(Calendar $calendar): array
    {
        return $calendar->only('id', 'name', 'color', 'is_focus');
    }
}
