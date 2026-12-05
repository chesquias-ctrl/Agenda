// ============ Savia · agenda ============
(() => {
  const HOUR_START = 0, HOUR_END = 24, HOUR_H = 48;   // el día completo, 00:00 – 24:00
  const DOW = ['LUN', 'MAR', 'MIE', 'JUE', 'VIE', 'SAB', 'DOM'];
  const MONTHS = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

  const root = document.getElementById('agenda');
  const $ = (id) => document.getElementById(id);

  // ---------- Utilidades ----------
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const fmtH = (h) => (Math.round(h * 10) / 10).toString().replace('.', ',');
  const esc = (s) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const mondayOf = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const isoWeek = (d) => {
    const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
    return Math.ceil((((t - new Date(Date.UTC(t.getUTCFullYear(), 0, 1))) / 864e5) + 1) / 7);
  };

  // ---------- Estado ----------
  const normDate = (d) => String(d).slice(0, 10);   // "2026-12-02T..." -> "2026-12-02"
  let events = JSON.parse(root.dataset.events).map(e => ({ ...e, date: normDate(e.date) }));  // vienen de la BD
  let tasks = JSON.parse(root.dataset.tasks);
  let notesMap = JSON.parse(root.dataset.notes || '{}');
  if (Array.isArray(notesMap)) notesMap = {};
  let calendars = JSON.parse(root.dataset.calendars || '[]');   // calendarios creados por el usuario
  if (!Array.isArray(calendars)) calendars = [];
  const storedCals = store.get('savia.cals2', null);
  let activeCals = new Set(storedCals || calendars.map(c => String(c.id)));   // calendarios visibles
  const saveActiveCals = () => store.set('savia.cals2', [...activeCals]);
  const calById = (id) => calendars.find(c => String(c.id) === String(id));
  let view = 'week';
  let cursor = new Date();
  let query = '';

  // ---------- API (Laravel) ----------
  const csrf = document.querySelector('meta[name="csrf-token"]').content;
  async function api(method, url, body) {
    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-CSRF-TOKEN': csrf,
        'X-Requested-With': 'XMLHttpRequest'
      },
      body: body ? JSON.stringify(body) : undefined
    });
    if (res.status === 401 || res.status === 419) { location.href = '/login'; throw new Error('Sesión expirada'); }
    if (!res.ok) {
      let msg = 'Error ' + res.status;
      try { const j = await res.json(); msg = Object.values(j.errors || {}).flat()[0] || j.message || msg; } catch {}
      throw new Error(msg);
    }
    return res.json();
  }
  const notify = (m) => alert(m);
  const setSaved = (txt) => { const f = document.querySelector('.main__foot span'); if (f) f.textContent = txt; };
  const tracked = async (fn) => {
    setSaved('Guardando…');
    try { const r = await fn(); setSaved('✓ Todos los cambios guardados'); return r; }
    catch (e) { setSaved('⚠ No se pudo guardar'); notify(e.message); throw e; }
  };

  const visible = () => events.filter(e =>
    activeCals.has(String(e.calendar_id)) && (!query || e.title.toLowerCase().includes(query)));

  // ---------- Calendario ----------
  const calendar = $('calendar');

  let autoScroll = true;      // al abrir/navegar, llevar la vista a la zona con actividad
  let scrollToMin = null;     // minuto concreto al que desplazarse (p. ej. el bloque recién creado)
  let newEventId = null;      // id del bloque recién creado (para animarlo solo a él)

  // Reparte en columnas los bloques que se solapan para que todos se vean
  function layoutDay(list) {
    const items = list
      .map(e => ({ e, s: toMin(e.start), f: toMin(e.end), col: 0, n: 1 }))
      .sort((a, b) => a.s - b.s || b.f - a.f);
    let cluster = [], clusterEnd = -1, colEnds = [];
    const flush = () => {
      const n = Math.max(...cluster.map(i => i.col)) + 1;
      cluster.forEach(i => { i.n = n; });
      cluster = []; colEnds = []; clusterEnd = -1;
    };
    items.forEach(it => {
      if (cluster.length && it.s >= clusterEnd) flush();
      let c = colEnds.findIndex(end => end <= it.s);
      if (c === -1) { c = colEnds.length; colEnds.push(it.f); } else colEnds[c] = it.f;
      it.col = c; cluster.push(it); clusterEnd = Math.max(clusterEnd, it.f);
    });
    if (cluster.length) flush();
    return items;
  }

  function renderWeek() {
    const prevScroll = calendar.scrollTop;
    const animate = autoScroll && newEventId === null;   // animar todo solo al abrir/navegar
    let evIdx = 0;
    const monday = mondayOf(cursor);
    const todayIso = iso(new Date());
    const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
    const list = visible();

    let html = '<div class="week"><div class="week__head"><div></div>';
    days.forEach((d, i) => {
      html += `<div class="${iso(d) === todayIso ? 'is-today' : ''}">${DOW[i]} <b>${pad(d.getDate())}</b></div>`;
    });
    html += '</div><div class="times">';
    for (let h = HOUR_START; h < HOUR_END; h++) html += `<div>${pad(h)}:00</div>`;
    html += '</div>';

    days.forEach(d => {
      const di = iso(d);
      html += `<div class="day ${di === todayIso ? 'is-today' : ''}" data-date="${di}" style="height:${(HOUR_END - HOUR_START) * HOUR_H}px">`;
      layoutDay(list.filter(e => e.date === di)).forEach(({ e, col, n }) => {
        const top = (toMin(e.start) - HOUR_START * 60) / 60 * HOUR_H;
        const h = Math.max((toMin(e.end) - toMin(e.start)) / 60 * HOUR_H - 2, 18);
        const pos = `left:calc(4px + ${col} * (100% - 8px) / ${n});width:calc((100% - 8px) / ${n} - 2px);right:auto;`;
        const isNew = String(e.id) === String(newEventId) ? ' ev--new' : '';
        const cal = calById(e.calendar_id);
        html += `<div class="ev${isNew}" data-id="${e.id}" style="--bar:${cal ? cal.color : '#7C8594'};--i:${evIdx++};top:${top}px;height:${h}px;${pos}" title="${cal ? esc(cal.name) + ' · ' : ''}Clic para eliminar">
                   <small>${e.start} - ${e.end}</small>${esc(e.title)}</div>`;
      });
      html += '</div>';
    });
    html += '</div>';
    calendar.innerHTML = html;
    calendar.classList.toggle('animate-events', animate);
    placeNowLine();

    // Posición del scroll: respetar la actual, salvo al abrir o navegar
    if (autoScroll) {
      let target = scrollToMin;
      if (target === null) {
        const weekIso = days.map(iso);
        if (weekIso.includes(todayIso)) {
          const n = new Date(); target = n.getHours() * 60 + n.getMinutes() - 60;
        } else {
          const starts = list.filter(e => weekIso.includes(e.date)).map(e => toMin(e.start));
          target = starts.length ? Math.min(...starts) - 30 : 7 * 60;
        }
      }
      calendar.scrollTop = Math.max(0, target) / 60 * HOUR_H;
      autoScroll = false; scrollToMin = null;
    } else {
      calendar.scrollTop = prevScroll;
    }
    newEventId = null;

    const end = addDays(monday, 6);
    $('rangeTitle').textContent = `${MONTHS[cursor.getMonth()]} ${cursor.getFullYear()}`;
    $('weekMeta').textContent = `${monday.getDate()}-${end.getDate()} ${MONTHS[end.getMonth()].slice(0, 3).toLowerCase()}., ${end.getFullYear()} · Semana ${isoWeek(monday)}`;
  }

  function renderMonth() {
    calendar.classList.toggle('animate-events', autoScroll);
    autoScroll = false; scrollToMin = null; newEventId = null;
    const y = cursor.getFullYear(), m = cursor.getMonth();
    const start = mondayOf(new Date(y, m, 1));
    const todayIso = iso(new Date());
    const list = visible();
    let html = '<div class="month">' + DOW.map(d => `<div class="month__dow">${d}</div>`).join('');
    for (let i = 0; i < 42; i++) {
      const d = addDays(start, i), di = iso(d);
      const evs = list.filter(e => e.date === di).sort((a, b) => a.start.localeCompare(b.start));
      html += `<div class="month__cell ${d.getMonth() !== m ? 'is-out' : ''} ${di === todayIso ? 'is-today' : ''}" data-date="${di}"><span>${d.getDate()}</span>`;
      evs.slice(0, 3).forEach(e => { const c = calById(e.calendar_id); html += `<div class="month__ev" style="--bar:${c ? c.color : '#7C8594'}">${esc(e.title)}</div>`; });
      if (evs.length > 3) html += `<div class="month__ev">+${evs.length - 3} más</div>`;
      html += '</div>';
    }
    calendar.innerHTML = html + '</div>';
    $('rangeTitle').textContent = `${MONTHS[m]} ${y}`;
    $('weekMeta').textContent = `${MONTHS[m]} ${y}`;
  }

  function placeNowLine() {
    calendar.querySelectorAll('.nowline').forEach(n => n.remove());
    const col = calendar.querySelector('.day.is-today');
    if (!col) return;
    const now = new Date();
    const mins = now.getHours() * 60 + now.getMinutes() - HOUR_START * 60;
    if (mins < 0 || mins > (HOUR_END - HOUR_START) * 60) return;
    const line = document.createElement('div');
    line.className = 'nowline';
    line.style.top = (mins / 60 * HOUR_H) + 'px';
    col.appendChild(line);
  }

  function updateFocusStats() {
    const monday = mondayOf(cursor), from = iso(monday), to = iso(addDays(monday, 6));
    const hrs = events
      .filter(e => { const c = calById(e.calendar_id); return c && c.is_focus && e.date >= from && e.date <= to; })
      .reduce((s, e) => s + (toMin(e.end) - toMin(e.start)) / 60, 0);
    $('focusPill').textContent = `◉ ${fmtH(hrs)} h de foco`;
    $('protectHours').textContent = `${fmtH(hrs)} h reservadas esta semana`;
  }

  function render() {
    view === 'week' ? renderWeek() : renderMonth();
    updateFocusStats();
  }

  // ---------- Navegación ----------
  const step = (dir) => {
    autoScroll = true;
    if (view === 'week') cursor = addDays(cursor, 7 * dir);
    else cursor = new Date(cursor.getFullYear(), cursor.getMonth() + dir, 1);
    render();
  };
  $('prevBtn').onclick = () => step(-1);
  $('nextBtn').onclick = () => step(1);
  $('todayBtn').onclick = () => { cursor = new Date(); autoScroll = true; render(); };

  $('viewSeg').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    view = b.dataset.view; autoScroll = true;
    $('viewSeg').querySelectorAll('button').forEach(x => x.classList.toggle('is-active', x === b));
    render();
  });

  // Búsqueda
  $('searchInput').addEventListener('input', (e) => {
    query = e.target.value.trim().toLowerCase();
    render(); renderTasks(); renderNoteList();
  });
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('searchInput').focus(); }
  });

  // Eliminar evento / clic en celda del mes
  calendar.addEventListener('click', (e) => {
    const ev = e.target.closest('.ev');
    if (ev) {
      const item = events.find(x => String(x.id) === ev.dataset.id);
      if (item && confirm(`¿Eliminar "${item.title}"?`)) {
        tracked(() => api('DELETE', `/api/events/${item.id}`)).then(() => {
          ev.classList.add('is-leaving');                       // se desvanece antes de desaparecer
          setTimeout(() => { events = events.filter(x => x.id !== item.id); render(); }, 220);
        }).catch(() => {});
      }
      return;
    }
    const cell = e.target.closest('.month__cell');
    if (cell) openModal(cell.dataset.date);
  });

  // ---------- Mis calendarios (los crea el propio usuario) ----------
  const SWATCHES = ['#DEDEE6', '#C3C3C3', '#7C8594', '#4D6C9B', '#6EA8FE', '#5EEAD4', '#86EFAC', '#FBBF24', '#F9A8D4', '#A78BFA'];
  const calModal = $('calModal'), calForm = $('calForm');
  let editingCalId = null;     // null = creando uno nuevo
  let afterCalSave = null;     // qué hacer al terminar (p. ej. seleccionarlo en el modal de bloque)

  function renderCalList() {
    $('calList').innerHTML = calendars.length
      ? calendars.map(c => `
          <li data-id="${c.id}">
            <label>
              <input type="checkbox" data-cal="${c.id}" ${activeCals.has(String(c.id)) ? 'checked' : ''}>
              <i style="--cal:${c.color}"></i><span>${esc(c.name)}</span>
            </label>
            <span class="cal-actions">
              <button type="button" data-edit title="Editar" aria-label="Editar calendario">✎</button>
              <button type="button" data-del title="Eliminar" aria-label="Eliminar calendario">✕</button>
            </span>
          </li>`).join('')
      : '<li class="cals__empty">Aún no tienes calendarios. Pulsa + para crear el primero.</li>';
  }

  function renderEventCalSelect(selectedId) {
    const sel = $('eventCal');
    if (!calendars.length) {
      sel.innerHTML = '<option value="">— Crea tu primer calendario —</option>';
      sel.disabled = true;
      return;
    }
    sel.disabled = false;
    sel.innerHTML = calendars.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('');
    sel.value = String(selectedId ?? calendars[0].id);
  }

  function setSwatch(color) {
    $('calColor').value = color;
    $('calPicker').value = color.toLowerCase();
    $('calColors').querySelectorAll('.swatch').forEach(b =>
      b.classList.toggle('is-selected', b.dataset.color.toLowerCase() === color.toLowerCase()));
  }

  function openCalModal(cal, after) {
    editingCalId = cal ? cal.id : null;
    afterCalSave = after || null;
    $('calModalTitle').textContent = cal ? 'Editar calendario' : 'Nuevo calendario';
    $('calName').value = cal ? cal.name : '';
    $('calFocus').checked = cal ? !!cal.is_focus : false;
    $('calError').textContent = '';
    $('calColors').innerHTML = SWATCHES.map(c =>
      `<button type="button" class="swatch" style="--sw:${c}" data-color="${c}" aria-label="Color ${c}"></button>`).join('');
    setSwatch(cal ? cal.color : SWATCHES[3]);
    calModal.hidden = false;
    $('calName').focus();
  }
  const closeCalModal = () => { calModal.hidden = true; afterCalSave = null; };

  $('addCalBtn').onclick = () => openCalModal();
  $('cancelCal').onclick = closeCalModal;
  calModal.addEventListener('click', (e) => { if (e.target === calModal) closeCalModal(); });
  $('calColors').addEventListener('click', (e) => { const b = e.target.closest('.swatch'); if (b) setSwatch(b.dataset.color); });
  $('calPicker').addEventListener('input', (e) => setSwatch(e.target.value));

  calForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = $('calName').value.trim();
    if (!name) { $('calError').textContent = 'Escribe un nombre para el calendario.'; $('calName').focus(); return; }
    const body = { name, color: $('calColor').value, is_focus: $('calFocus').checked };
    try {
      let saved;
      if (editingCalId) {
        saved = await tracked(() => api('PATCH', `/api/calendars/${editingCalId}`, body));
        calendars = calendars.map(c => String(c.id) === String(saved.id) ? saved : c);
      } else {
        saved = await tracked(() => api('POST', '/api/calendars', body));
        calendars.push(saved);
        activeCals.add(String(saved.id));
        saveActiveCals();
      }
      renderCalList(); renderEventCalSelect(saved.id); render();
      const done = afterCalSave;
      closeCalModal();
      if (done) done(saved);
    } catch { /* el aviso ya se mostró */ }
  });

  // Mostrar/ocultar, editar y eliminar desde la barra lateral
  $('calList').addEventListener('change', (e) => {
    const id = e.target.dataset.cal; if (!id) return;
    e.target.checked ? activeCals.add(String(id)) : activeCals.delete(String(id));
    saveActiveCals(); render();
  });
  $('calList').addEventListener('click', (e) => {
    const li = e.target.closest('li[data-id]'); if (!li) return;
    const cal = calById(li.dataset.id); if (!cal) return;
    if (e.target.closest('[data-edit]')) { openCalModal(cal); return; }
    if (e.target.closest('[data-del]')) {
      const n = events.filter(x => String(x.calendar_id) === String(cal.id)).length;
      const extra = n ? ` y sus ${n} bloque${n === 1 ? '' : 's'}` : '';
      if (!confirm(`¿Eliminar el calendario "${cal.name}"${extra}?`)) return;
      tracked(() => api('DELETE', `/api/calendars/${cal.id}`)).then(() => {
        calendars = calendars.filter(c => c !== cal);
        events = events.filter(x => String(x.calendar_id) !== String(cal.id));
        activeCals.delete(String(cal.id)); saveActiveCals();
        renderCalList(); renderEventCalSelect(); render();
      }).catch(() => {});
    }
  });

  // ---------- Modal de nuevo bloque ----------
  const modal = $('eventModal'), form = $('eventForm');
  function openModal(date) {
    if (!calendars.length) {            // sin calendarios: primero crear uno
      openCalModal(null, () => openModal(date));
      return;
    }
    form.reset();
    form.date.value = date || iso(new Date());
    renderEventCalSelect();
    $('eventError').textContent = '';
    modal.hidden = false;
    form.title.focus();
  }
  const closeModal = () => { modal.hidden = true; };
  $('addEventBtn').onclick = () => openModal();
  $('cancelEvent').onclick = closeModal;
  $('newCalInEvent').onclick = () => openCalModal(null, (saved) => renderEventCalSelect(saved.id));
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!calModal.hidden) closeCalModal(); else closeModal();   // cierra primero el de encima
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    if (!d.calendar_id) { $('eventError').textContent = 'Elige o crea un calendario.'; return; }
    if (toMin(d.end) <= toMin(d.start)) { $('eventError').textContent = 'La hora de fin debe ser posterior al inicio.'; return; }
    try {
      const saved = await tracked(() => api('POST', '/api/events', { ...d, title: d.title.trim() }));
      events.push({ ...saved, date: normDate(saved.date) });
      newEventId = saved.id;
      cursor = new Date(d.date + 'T00:00:00');
      autoScroll = true; scrollToMin = toMin(d.start) - 60;   // mostrar el bloque recién creado
      activeCals.add(String(saved.calendar_id)); saveActiveCals();   // asegurar que se vea
      renderCalList();
      closeModal(); render();
      if (location.hash !== '#agenda') location.hash = 'agenda';
    } catch { /* el aviso ya se mostró */ }
  });

  // ---------- Tareas (panel rápido + vista completa) ----------
  const taskList = $('taskList');
  let taskFilter = 'all';
  let flashTaskId = null;   // tarea recién marcada (para animar solo esa)

  const taskHTML = (t, full) => `
    <li class="${t.done ? 'is-done' : ''}${t._new ? ' is-new' : ''}${String(t.id) === String(flashTaskId) ? ' just-toggled' : ''}" data-id="${t.id}">
      <span class="box"></span>
      <div><strong>${esc(t.title)}</strong><small>${t.done ? 'Completada' : esc(t.meta)}</small></div>
      ${full ? '<button type="button" class="task-del" data-del title="Eliminar tarea" aria-label="Eliminar tarea">✕</button>' : ''}
    </li>`;

  function renderTasks() {
    const pending = tasks.filter(t => !t.done).length;
    taskList.innerHTML = tasks.map(t => taskHTML(t, false)).join('');
    $('taskBadge').textContent = pending;
    $('navTaskCount').textContent = pending;

    const shown = tasks.filter(t =>
      (taskFilter === 'all' || (taskFilter === 'pending' ? !t.done : t.done)) &&
      (!query || t.title.toLowerCase().includes(query)));
    $('tasksFull').innerHTML = shown.length
      ? shown.map(t => taskHTML(t, true)).join('')
      : '<li class="empty">No hay tareas aquí.</li>';
    $('tasksSummary').textContent = `${pending} pendientes · ${tasks.length - pending} completadas`;
    tasks.forEach(t => { delete t._new; });
    flashTaskId = null;
  }

  const findTask = (id) => tasks.find(x => String(x.id) === String(id));

  function toggleTask(id) {
    const t = findTask(id); if (!t) return;
    tracked(() => api('PATCH', `/api/tasks/${t.id}`, { done: !t.done }))
      .then((saved) => { t.done = saved.done; flashTaskId = t.id; renderTasks(); })
      .catch(() => {});
  }

  function removeTask(id) {
    const t = findTask(id);
    if (!t || !confirm(`¿Eliminar "${t.title}"?`)) return;
    tracked(() => api('DELETE', `/api/tasks/${t.id}`))
      .then(() => { tasks = tasks.filter(x => x !== t); renderTasks(); })
      .catch(() => {});
  }

  async function addTask(input) {
    const title = input.value.trim();
    if (!title) return;
    try {
      const saved = await tracked(() => api('POST', '/api/tasks', { title, meta: 'Hoy · Personal' }));
      tasks.unshift({ ...saved, _new: true });
      input.value = '';
      renderTasks();
    } catch {}
  }

  const onTaskClick = (e) => {
    const li = e.target.closest('li[data-id]'); if (!li) return;
    if (e.target.closest('[data-del]')) removeTask(li.dataset.id);
    else toggleTask(li.dataset.id);
  };
  taskList.addEventListener('click', onTaskClick);
  $('tasksFull').addEventListener('click', onTaskClick);
  $('taskForm').addEventListener('submit', (e) => { e.preventDefault(); addTask($('taskInput')); });
  $('taskFormFull').addEventListener('submit', (e) => { e.preventDefault(); addTask($('taskInputFull')); });
  $('taskFilter').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    taskFilter = b.dataset.filter;
    $('taskFilter').querySelectorAll('button').forEach(x => x.classList.toggle('is-active', x === b));
    renderTasks();
  });

  // ---------- Notas (panel del día + vista completa) ----------
  const todayKey = () => iso(new Date());
  const panelNotes = $('notes'), editor = $('noteEditor'), noteDate = $('noteDate');
  const DEFAULT_NOTE = panelNotes.value;
  let currentNote = todayKey();
  const noteTimers = {};
  if (typeof notesMap[todayKey()] === 'string') panelNotes.value = notesMap[todayKey()];

  const setNoteStatus = (txt) => { $('notesMeta').textContent = txt; $('noteMeta').textContent = txt; };
  const DAYS_ES = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  const fmtLong = (d) => {
    const [y, m, dd] = d.split('-').map(Number);
    return `${DAYS_ES[new Date(y, m - 1, dd).getDay()]}, ${dd} ${MONTHS[m - 1].slice(0, 3).toLowerCase()} ${y}`;
  };
  const preview = (b) => (b || '').split('\n').map(l => l.replace(/^#+\s*/, '').trim()).find(Boolean) || 'Nota vacía';

  function saveNote(date, body) {
    notesMap[date] = body;
    setNoteStatus('Markdown · Guardando…');
    clearTimeout(noteTimers[date]);
    noteTimers[date] = setTimeout(async () => {
      try { await api('PUT', `/api/notes/${date}`, { body }); setNoteStatus('Markdown · Guardado'); }
      catch { setNoteStatus('Markdown · ⚠ Sin guardar'); }
    }, 600);
    renderNoteList();
  }

  function renderNoteList() {
    const dates = Object.keys(notesMap)
      .filter(d => !query || (notesMap[d] || '').toLowerCase().includes(query))
      .sort().reverse();
    $('noteList').innerHTML = dates.length
      ? dates.map(d => `<li class="${d === currentNote ? 'is-active' : ''}" data-date="${d}">
            <b>${fmtLong(d)}</b><span>${esc(preview(notesMap[d]))}</span></li>`).join('')
      : '<li class="empty">Aún no hay notas.</li>';
  }

  function openNote(date) {
    currentNote = date;
    noteDate.value = date;
    editor.value = typeof notesMap[date] === 'string'
      ? notesMap[date]
      : (date === todayKey() ? panelNotes.value : '');
    renderNoteList();
  }

  panelNotes.addEventListener('input', () => {
    saveNote(todayKey(), panelNotes.value);
    if (currentNote === todayKey()) editor.value = panelNotes.value;
  });
  editor.addEventListener('input', () => {
    saveNote(currentNote, editor.value);
    if (currentNote === todayKey()) panelNotes.value = editor.value;
  });
  $('noteList').addEventListener('click', (e) => {
    const li = e.target.closest('li[data-date]'); if (li) openNote(li.dataset.date);
  });
  noteDate.addEventListener('change', () => { if (noteDate.value) openNote(noteDate.value); });
  $('noteToday').onclick = () => openNote(todayKey());
  $('noteDelete').onclick = () => {
    const d = currentNote;
    if (typeof notesMap[d] !== 'string') { editor.value = ''; return; }
    if (!confirm(`¿Eliminar la nota del ${fmtLong(d)}?`)) return;
    clearTimeout(noteTimers[d]);
    tracked(() => api('DELETE', `/api/notes/${d}`)).then(() => {
      delete notesMap[d];
      if (d === todayKey()) panelNotes.value = DEFAULT_NOTE;
      openNote(d);
    }).catch(() => {});
  };

  // ---------- Navegación lateral: Agenda / Tareas / Notas ----------
  const VIEWS = ['agenda', 'tareas', 'notas'];
  function showView(name) {
    if (!VIEWS.includes(name)) name = 'agenda';
    VIEWS.forEach(v => { $('view-' + v).hidden = v !== name; });
    const cur = $('view-' + name);
    cur.classList.remove('view-enter'); void cur.offsetWidth; cur.classList.add('view-enter');
    document.querySelectorAll('.nav__item').forEach(a => a.classList.toggle('is-active', a.dataset.view === name));
    if (name === 'agenda') { autoScroll = true; render(); }
    if (name === 'notas') openNote(currentNote);
    if (name === 'tareas') renderTasks();
  }
  window.addEventListener('hashchange', () => showView(location.hash.slice(1)));

  // ---------- Cabecera del panel y cierre de sesión ----------
  const now = new Date();
  const dayName = ['DOM','LUN','MAR','MIÉRCOLES','JUE','VIE','SAB'];
  const longDays = ['DOMINGO','LUNES','MARTES','MIÉRCOLES','JUEVES','VIERNES','SÁBADO'];
  $('todayLabel').textContent = `${longDays[now.getDay()]}, ${now.getDate()} ${MONTHS[now.getMonth()].slice(0, 3).toUpperCase()}.`;
  $('logoutBtn').onclick = () => $('logoutForm').submit();

  // ---------- Inicio ----------
  renderCalList();
  renderEventCalSelect();
  renderTasks();
  renderNoteList();
  render();
  showView(location.hash.slice(1));
  setInterval(placeNowLine, 60000);
})();
