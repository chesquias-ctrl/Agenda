<?php

namespace App\Http\Controllers;

use App\Models\Task;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    public function store(Request $request)
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:160'],
            'meta'  => ['nullable', 'string', 'max:80'],
        ]);

        $task = Task::create([
            'user_id' => $request->user()->id,
            'title'   => $data['title'],
            'meta'    => $data['meta'] ?? 'Hoy · Personal',
        ]);

        return response()->json($task->only('id', 'title', 'meta', 'done'), 201);
    }

    public function update(Request $request, Task $task)
    {
        abort_unless($task->user_id === $request->user()->id, 403);

        $task->update($request->validate(['done' => ['required', 'boolean']]));

        return response()->json($task->only('id', 'title', 'meta', 'done'));
    }

    public function destroy(Request $request, Task $task)
    {
        abort_unless($task->user_id === $request->user()->id, 403);
        $task->delete();

        return response()->json(['ok' => true]);
    }
}
