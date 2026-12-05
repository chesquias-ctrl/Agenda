@extends('layouts.app')

@section('title', 'Agenda · Savia')
@section('body-class', 'page-agenda')

@section('content')
<div class="app" id="agenda"
    data-events='@json($events)'
    data-calendars='@json($calendars)'
    data-tasks='@json($tasks)'
    data-notes='@json($notes)'>

    {{-- Barra lateral --}}
    <aside class="sidebar">
        <div class="sidebar__top">
            <a class="brand" href="{{ route('agenda') }}">savia<span>/</span></a>
        </div>

        <div class="user">
            <strong>{{ auth()->user()->name ?? 'Valentina García' }}</strong>
            <small>Espacio personal ⌄</small>
        </div>

        <label class="search">
            <svg viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
            </svg>
            <input type="text" placeholder="Buscar" id="searchInput">
            <kbd>⌘ K</kbd>
        </label>

        <nav class="nav">
            <a href="#agenda" class="nav__item is-active" data-view="agenda">
                <svg viewBox="0 0 24 24">
                    <rect x="3" y="5" width="18" height="16" rx="2" />
                    <path d="M3 10h18M8 3v4M16 3v4" />
                </svg>Agenda
            </a>
            <a href="#tareas" class="nav__item" data-view="tareas">
                <svg viewBox="0 0 24 24">
                    <rect x="4" y="4" width="16" height="16" rx="3" />
                    <path d="m8 12 3 3 5-6" />
                </svg>Tareas<span class="nav__count" id="navTaskCount">4</span>
            </a>
            <a href="#notas" class="nav__item" data-view="notas">
                <svg viewBox="0 0 24 24">
                    <path d="M6 3h9l4 4v14H6z" />
                    <path d="M9 12h7M9 16h5" />
                </svg>Notas
            </a>
        </nav>

        <p class="sidebar__label">Mis calendarios <button type="button" class="add-cal" id="addCalBtn" title="Nuevo calendario" aria-label="Nuevo calendario">+</button></p>
        <ul class="cals" id="calList"></ul>

        <div class="protect">
            <p class="eyebrow">Protege tu enfoque</p>
            <strong>Tu mejor trabajo necesita espacio.</strong>
            <small id="protectHours">0 h reservadas este mes</small>
        </div>

        <button type="button" class="btn btn--outline btn--block logout" id="logoutBtn">
            <svg viewBox="0 0 24 24">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <path d="m16 17 5-5-5-5" />
                <path d="M21 12H9" />
            </svg>
            Cerrar sesión
        </button>
    </aside>

    {{-- Calendario --}}
    <main class="main" id="view-agenda">
        <header class="main__head">
            <div>
                <p class="crumb">Mi espacio / Agenda</p>
                <h1>Tu mes, con intención.</h1>
            </div>
            <span class="pill" id="focusPill">◉ 0 h de foco</span>
        </header>

        <div class="toolbar">
            <h2 id="rangeTitle">Diciembre 2026</h2>
            <div class="toolbar__nav">
                <button class="icon-btn" id="prevBtn" aria-label="Anterior">‹</button>
                <button class="icon-btn" id="nextBtn" aria-label="Siguiente">›</button>
                <button class="chip" id="todayBtn">Hoy</button>
            </div>
            <button class="btn btn--primary btn--sm" id="addEventBtn">+ Agendar</button>
        </div>

        <div class="calendar" id="calendar"></div>

        <footer class="main__foot">
            <span>✓ Todos los cambios guardados</span>
            <span id="weekMeta"></span>
        </footer>
    </main>

    {{-- Vista: Tareas --}}
    <main class="main" id="view-tareas" hidden>
        <header class="main__head">
            <div>
                <p class="crumb">Mi espacio / Tareas</p>
                <h1>Lo importante, primero.</h1>
            </div>
            <span class="pill" id="tasksSummary">0 pendientes</span>
        </header>

        <div class="toolbar">
            <h2>Tus tareas</h2>
            <div class="toolbar__nav">
                <div class="seg" id="taskFilter" style="margin-left:0">
                    <button class="is-active" data-filter="all">Todas</button>
                    <button data-filter="pending">Pendientes</button>
                    <button data-filter="done">Completadas</button>
                </div>
            </div>
        </div>

        <form class="task-add task-add--full" id="taskFormFull">
            <input type="text" id="taskInputFull" placeholder="+ Añadir tarea (Enter para guardar)" autocomplete="off">
        </form>
        <ul class="tasks tasks--full" id="tasksFull"></ul>
    </main>

    {{-- Vista: Notas --}}
    <main class="main" id="view-notas" hidden>
        <header class="main__head">
            <div>
                <p class="crumb">Mi espacio / Notas</p>
                <h1>Piensa con calma.</h1>
            </div>
        </header>

        <div class="toolbar">
            <h2>Notas</h2>
            <div class="toolbar__nav">
                <input type="date" id="noteDate" class="date-input" aria-label="Fecha de la nota">
                <button class="chip" id="noteToday">Hoy</button>
                <button class="chip chip--danger" id="noteDelete">Eliminar nota</button>
            </div>
        </div>

        <div class="notes-layout">
            <ul class="note-list" id="noteList"></ul>
            <div class="note-editor">
                <textarea id="noteEditor" spellcheck="false" placeholder="Escribe aquí tu nota de este día..."></textarea>
                <small class="notes__meta" id="noteMeta">Markdown · Guardado</small>
            </div>
        </div>
    </main>

    {{-- Panel derecho --}}
    <aside class="panel">
        <header class="panel__head">
            <small id="todayLabel">HOY</small>
            <h3>Un día a la vez.</h3>
        </header>

        <section class="card">
            <div class="card__head">
                <h4>Tareas rápidas</h4><span class="badge" id="taskBadge">0</span>
            </div>
            <p class="sync">✓ Google Tasks · Sincronizado</p>
            <ul class="tasks" id="taskList"></ul>
            <form class="task-add" id="taskForm">
                <input type="text" id="taskInput" placeholder="+ Añadir tarea" autocomplete="off">
            </form>
        </section>

        <section class="card">
            <div class="card__head">
                <h4>Notas del día</h4>
            </div>
            <textarea id="notes" class="notes" spellcheck="false" placeholder="Escribe aquí...">{{ $defaultNote }}</textarea>
            <small class="notes__meta" id="notesMeta">Markdown · Guardado</small>
        </section>

        <p class="panel__foot">Tu espacio es solo tuyo.</p>
    </aside>

    {{-- Modal nuevo bloque --}}
    <div class="modal" id="eventModal" hidden>
        <form class="modal__box" id="eventForm">
            <h3>Nuevo bloque</h3>
            <label>Título<input type="text" name="title" required placeholder="[FOCO] Trabajo profundo"></label>
            <label>Fecha<input type="date" name="date" required></label>
            <div class="modal__row">
                <label>Inicio<input type="time" name="start" value="09:00" required></label>
                <label>Fin<input type="time" name="end" value="10:00" required></label>
            </div>
            <label>Calendario
                <select name="calendar_id" id="eventCal"></select>
            </label>
            <button type="button" class="link-btn" id="newCalInEvent">+ Nuevo calendario</button>
            <p class="field__error" id="eventError"></p>
            <div class="modal__actions">
                <button type="button" class="btn btn--outline btn--sm" id="cancelEvent">Cancelar</button>
                <button type="submit" class="btn btn--primary btn--sm">Guardar</button>
            </div>
        </form>
    </div>

    {{-- Modal calendario (crear / editar) --}}
    <div class="modal" id="calModal" hidden>
        <form class="modal__box" id="calForm" novalidate>
            <h3 id="calModalTitle">Nuevo calendario</h3>
            <label>Nombre
                <input type="text" id="calName" maxlength="40" placeholder="Ej: Estudio, Gimnasio, Trabajo…" autocomplete="off">
            </label>
            <div class="modal__field">
                <span>Color</span>
                <div class="swatches" id="calColors"></div>
                <input type="hidden" id="calColor">
                <label class="modal__inline">Otro color <input type="color" id="calPicker" value="#7C8594"></label>
            </div>
            <label class="check"><input type="checkbox" id="calFocus"> Cuenta como tiempo de foco</label>
            <p class="field__error" id="calError"></p>
            <div class="modal__actions">
                <button type="button" class="btn btn--outline btn--sm" id="cancelCal">Cancelar</button>
                <button type="submit" class="btn btn--primary btn--sm">Guardar</button>
            </div>
        </form>
    </div>
</div>

<form id="logoutForm" method="POST" action="{{ route('logout') }}" hidden>@csrf</form>
@endsection

@push('scripts')
<script src="{{ asset('js/agenda.js') }}"></script>
@endpush