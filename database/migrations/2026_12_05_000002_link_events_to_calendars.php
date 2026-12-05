<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('calendar_events', 'calendar_id')) {
            Schema::table('calendar_events', function (Blueprint $table) {
                $table->foreignId('calendar_id')->nullable()->constrained('calendars')->cascadeOnDelete();
            });
        }

        if (! Schema::hasColumn('calendar_events', 'cal')) {
            return;   // ya convertido
        }

        // Los antiguos tipos fijos ("cal") pasan a ser calendarios propios de cada usuario
        $defaults = [
            'profundo'    => ['Trabajo Profundo',   '#DEDEE6', true],
            'compromisos' => ['Compromisos',        '#7C8594', false],
            'rutinas'     => ['Rutinas y Hábitos',  '#4D6C9B', false],
            'admin'       => ['Administración',     '#C3C3C3', false],
        ];

        $pairs = DB::table('calendar_events')->select('user_id', 'cal')->distinct()->get();
        foreach ($pairs as $p) {
            [$name, $color, $focus] = $defaults[$p->cal] ?? [ucfirst((string) $p->cal), '#7C8594', false];

            $id = DB::table('calendars')->insertGetId([
                'user_id' => $p->user_id, 'name' => $name, 'color' => $color,
                'is_focus' => $focus, 'created_at' => now(), 'updated_at' => now(),
            ]);

            DB::table('calendar_events')
                ->where('user_id', $p->user_id)->where('cal', $p->cal)
                ->update(['calendar_id' => $id]);
        }

        Schema::table('calendar_events', function (Blueprint $table) {
            $table->dropColumn('cal');
        });
    }

    public function down(): void
    {
        Schema::table('calendar_events', function (Blueprint $table) {
            $table->string('cal', 20)->default('profundo');
        });

        Schema::table('calendar_events', function (Blueprint $table) {
            $table->dropConstrainedForeignId('calendar_id');
        });
    }
};
