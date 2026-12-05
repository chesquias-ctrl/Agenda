<?php

namespace Database\Seeders;

use App\Models\Calendar;
use App\Models\CalendarEvent;
use App\Models\DailyNote;
use App\Models\Task;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class SaviaSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::updateOrCreate(
            ['email' => 'admin@ejemplo.com'],
            ['name' => 'Administrador', 'password' => Hash::make('12345678')]
        );

        $monday = now('America/Lima')->startOfWeek(); // lunes de la semana actual

        // [día(0=lun), inicio, fin, título, calendario]
        $rows = [
            [0,'08:00','08:30','Rutina de mañana','rutinas'],
            [0,'10:00','12:00','[FOCO] Estrategia Q4','profundo'],
            [0,'12:00','12:30','[1:1] Sync de equipo','compromisos'],
            [0,'14:00','15:30','[1:1] Revisión de diseño','compromisos'],
            [0,'17:00','18:00','Inbox cero','admin'],
            [1,'08:30','10:30','[FOCO] Sprint de producto','profundo'],
            [1,'12:00','13:00','[1:1] Revisión de diseño','compromisos'],
            [1,'15:00','17:00','[FOCO] Explorar ideas','profundo'],
            [1,'18:00','19:00','Plan de mañana','rutinas'],
            [2,'08:00','09:00','Lectura diaria','rutinas'],
            [2,'09:30','11:30','[FOCO] Estrategia Q4','profundo'],
            [2,'15:00','17:30','[FOCO] Diseñar sin ruido','profundo'],
            [3,'09:00','11:00','[FOCO] Roadmap 2027','profundo'],
            [3,'13:00','14:30','[1:1] 1:1 con Ana','compromisos'],
            [3,'16:00','17:30','Documentación','admin'],
            [4,'08:00','09:00','Movimiento','rutinas'],
            [4,'10:00','12:00','[FOCO] Foco creativo','profundo'],
            [4,'14:00','15:30','Cierre semanal','compromisos'],
            [5,'09:00','10:30','Leer y desconectar','rutinas'],
            [6,'17:00','18:30','Preparar la semana','admin'],
        ];

        CalendarEvent::where('user_id', $user->id)->delete();
        Calendar::where('user_id', $user->id)->delete();

        // Calendarios de ejemplo (el usuario puede editarlos, borrarlos o crear los suyos)
        $cals = [];
        foreach ([
            'profundo'    => ['Trabajo Profundo',  '#DEDEE6', true],
            'compromisos' => ['Compromisos',       '#7C8594', false],
            'rutinas'     => ['Rutinas y Hábitos', '#4D6C9B', false],
            'admin'       => ['Administración',    '#C3C3C3', false],
        ] as $key => [$name, $color, $focus]) {
            $cals[$key] = Calendar::create([
                'user_id' => $user->id, 'name' => $name, 'color' => $color, 'is_focus' => $focus,
            ]);
        }

        foreach ($rows as [$d, $start, $end, $title, $cal]) {
            CalendarEvent::create([
                'user_id' => $user->id,
                'calendar_id' => $cals[$cal]->id,
                'date'    => $monday->copy()->addDays($d)->toDateString(),
                'start'   => $start,
                'end'     => $end,
                'title'   => $title,
            ]);
        }

        Task::where('user_id', $user->id)->delete();
        foreach ([
            ['Enviar propuesta a Clara', 'Hoy · Trabajo', false],
            ['Preparar revisión de diseño', 'Hoy · Producto', false],
            ['Revisar presupuesto Q4', 'Hoy · Administración', false],
            ['Reservar bloque de lectura', 'Hoy · Personal', false],
            ['Revisar agenda del día', 'Completada', true],
        ] as [$title, $meta, $done]) {
            Task::create(['user_id' => $user->id, 'title' => $title, 'meta' => $meta, 'done' => $done]);
        }

        DailyNote::updateOrCreate(
            ['user_id' => $user->id, 'date' => now('America/Lima')->toDateString()],
            ['body' => "# Hacer espacio para pensar\n\nNo todo lo urgente merece mi mejor hora del día.\n\nPRIORIDADES DE HOY\n• Aterrizar la estrategia de Q4\n• Compartir feedback con Ana\n• Dejar margen para las ideas\n\n> Una cosa a la vez. Bien hecha."]
        );
    }
}
