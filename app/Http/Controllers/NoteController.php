<?php

namespace App\Http\Controllers;

use App\Models\DailyNote;
use Illuminate\Http\Request;

class NoteController extends Controller
{
    public function update(Request $request, string $date)
    {
        abort_unless($this->validDate($date), 404);

        $data = $request->validate([
            'body' => ['nullable', 'string', 'max:20000'],
        ]);

        DailyNote::updateOrCreate(
            ['user_id' => $request->user()->id, 'date' => $date],
            ['body' => $data['body'] ?? '']
        );

        return response()->json(['ok' => true]);
    }

    public function destroy(Request $request, string $date)
    {
        abort_unless($this->validDate($date), 404);

        DailyNote::where('user_id', $request->user()->id)->where('date', $date)->delete();

        return response()->json(['ok' => true]);
    }

    private function validDate(string $date): bool
    {
        if (! preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $date, $m)) {
            return false;
        }
        return checkdate((int) $m[2], (int) $m[3], (int) $m[1]);
    }
}
