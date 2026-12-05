@extends('layouts.app')

@section('title', 'Acceso · Savia')
@section('body-class', 'page-login')

@section('content')
<main class="login">
    <section class="login__form-side">
        <a class="brand brand--lg" href="{{ route('login') }}">savia<span>/</span></a>

        <div class="login__form-wrap">
            <p class="eyebrow">Menos ruido. Más claridad.</p>
            <h1 class="login__title">Bienvenido a tu<br>espacio de enfoque</h1>
            <p class="login__lead">Tu tiempo, tus ideas y lo que de verdad importa.<br>Todo en un mismo lugar.</p>

            <form id="loginForm" method="POST" action="{{ route('login.post') }}" novalidate>
                @csrf

                <div class="field">
                    <label for="email">Correo electrónico</label>
                    <div class="input">
                        <svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>
                        <input id="email" name="email" type="email" placeholder="nombre@empresa.com" value="{{ old('email', 'admin@ejemplo.com') }}" autocomplete="email">
                    </div>
                    <small class="field__error" data-error="email">{{ $errors->first('email') }}</small>
                </div>

                <div class="field">
                    <div class="field__row">
                        <label for="password">Contraseña</label>
                        <a href="#" class="link">¿La olvidaste?</a>
                    </div>
                    <div class="input">
                        <svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>
                        <input id="password" name="password" type="password" placeholder="••••••••••••" value="12345678" autocomplete="current-password">
                        <button type="button" class="input__toggle" id="togglePassword" aria-label="Mostrar contraseña">
                            <svg viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>
                        </button>
                    </div>
                    <small class="field__error" data-error="password">{{ $errors->first('password') }}</small>
                </div>

                <button type="submit" class="btn btn--primary btn--block" id="loginBtn">
                    <span>Iniciar sesión</span>
                    <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
                </button>

                <div class="divider"><span>o continúa con</span></div>

                <a href="#" class="btn btn--outline btn--block">
                    <b class="g">G</b> Continuar con Google
                </a>

                <p class="login__foot">¿Aún no tienes cuenta? <a href="#" class="link">Crea tu espacio</a></p>
            </form>
        </div>

        <footer class="login__legal">
            <span>© {{ date('Y') }} Savia</span>
            <span><a href="#">Privacidad</a><a href="#">Términos</a></span>
        </footer>
    </section>

    <section class="login__promo">
        <p class="eyebrow">Un espacio para lo esencial</p>
        <h2>Dale espacio<br>a tu mejor trabajo.</h2>
        <p class="login__promo-lead">Menos pestañas abiertas. Más intención en cada día.</p>

        <div class="mini" aria-hidden="true">
            <div class="mini__head">
                <span>Tu semana, con intención</span>
                <em>✓ Todo en su lugar</em>
            </div>
            <div class="mini__grid">
                <div class="mini__col"><b>LUN 07</b><i class="mini__ev mini__ev--f" style="top:36px;height:56px"><small>09:00</small>Estrategia Q4</i><i class="mini__ev" style="top:104px;height:36px"><small>11:30</small>Lectura</i></div>
                <div class="mini__col"><b>MAR 08</b><i class="mini__ev mini__ev--f" style="top:8px;height:56px"><small>08:00</small>Plan de equipo</i><i class="mini__ev" style="top:76px;height:36px"><small>12:00</small>Ideas</i></div>
                <div class="mini__col mini__col--today"><b>MIÉ 09</b><i class="mini__ev mini__ev--f" style="top:20px;height:56px"><small>09:00</small>Trabajo profundo</i><i class="mini__ev" style="top:88px;height:36px"><small>14:00</small>Diseño</i></div>
                <div class="mini__col"><b>JUE 10</b><i class="mini__ev mini__ev--f" style="top:44px;height:56px"><small>10:00</small>Producto</i><i class="mini__ev" style="top:112px;height:36px"><small>15:00</small>1:1 con Ana</i></div>
                <div class="mini__col"><b>VIE 11</b><i class="mini__ev mini__ev--f" style="top:12px;height:56px"><small>09:00</small>Foco creativo</i><i class="mini__ev" style="top:80px;height:36px"><small>13:00</small>Cierre semanal</i></div>
            </div>
        </div>

        <div class="stats">
            <div><strong data-count="14.5" data-suffix=" h">14,5 h</strong><span>de trabajo profundo</span><small>Esta semana</small></div>
            <div><strong data-count="82" data-suffix="%">82%</strong><span>de tiempo con intención</span><small>+12% vs. semana anterior</small></div>
            <div><strong>Un solo</strong><span>espacio para todo</span><small>Agenda · Tareas · Notas</small></div>
        </div>

        <footer class="login__legal login__legal--promo">
            <span>Diseñado para avanzar sin prisa.</span><span>01 — 02</span>
        </footer>
    </section>
</main>
@endsection

@push('scripts')
    <script src="{{ asset('js/login.js') }}"></script>
@endpush
