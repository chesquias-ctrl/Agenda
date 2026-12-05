<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CalendarEvent extends Model
{
    // "date" se guarda y se devuelve como texto Y-m-d (sin cast a Carbon),
    // así el JSON siempre trae "2026-12-02" y coincide con el calendario.
    protected $fillable = ['user_id', 'calendar_id', 'title', 'date', 'start', 'end'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function calendar()
    {
        return $this->belongsTo(Calendar::class);
    }
}
