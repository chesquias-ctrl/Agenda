(() => {
    const DOW = ["LUN", "MAR", "MIE", "JUE", "VIE", "SAB", "DOM"];
    const MONTHS = [
        "Enero",
        "Febrero",
        "Marzo",
        "Abril",
        "Mayo",
        "Junio",
        "Julio",
        "Agosto",
        "Septiembre",
        "Octubre",
        "Noviembre",
        "Diciembre",
    ];

    const root = document.getElementById("agenda");
    const $ = (id) => document.getElementById(id);

    const store = {
        get(k, d) {
            try {
                const v = localStorage.getItem(k);
                return v ? JSON.parse(v) : d;
            } catch {
                return d;
            }
        },
        set(k, v) {
            try {
                localStorage.setItem(k, JSON.stringify(v));
            } catch {}
        },
    };
    const pad = (n) => String(n).padStart(2, "0");
    const norm = (s) =>
        String(s)
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase();
    const iso = (d) =>
        `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const toMin = (t) => {
        const [h, m] = t.split(":").map(Number);
        return h * 60 + m;
    };
    const fmtH = (h) => (Math.round(h * 10) / 10).toString().replace(".", ",");
    const esc = (s) =>
        s.replace(
            /[&<>"]/g,
            (c) =>
                ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
        );
    const mondayOf = (d) => {
        const x = new Date(d);
        x.setHours(0, 0, 0, 0);
        x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
        return x;
    };
    const addDays = (d, n) => {
        const x = new Date(d);
        x.setDate(x.getDate() + n);
        return x;
    };
    const isoWeek = (d) => {
        const t = new Date(
            Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()),
        );
        t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
        return Math.ceil(
            ((t - new Date(Date.UTC(t.getUTCFullYear(), 0, 1))) / 864e5 + 1) /
                7,
        );
    };

    const normDate = (d) => String(d).slice(0, 10);
    let events = JSON.parse(root.dataset.events).map((e) => ({
        ...e,
        date: normDate(e.date),
    }));
    let tasks = JSON.parse(root.dataset.tasks);
    let notesMap = JSON.parse(root.dataset.notes || "{}");
    if (Array.isArray(notesMap)) notesMap = {};
    let calendars = JSON.parse(root.dataset.calendars || "[]");
    if (!Array.isArray(calendars)) calendars = [];
    const storedCals = store.get("savia.cals2", null);
    let activeCals = new Set(storedCals || calendars.map((c) => String(c.id)));
    const saveActiveCals = () => store.set("savia.cals2", [...activeCals]);
    const calById = (id) => calendars.find((c) => String(c.id) === String(id));
    let cursor = new Date();
    let query = "";
    let focusDate = null;
    let showHol = store.get("savia.holidays", true);

    const csrf = document.querySelector('meta[name="csrf-token"]').content;
    async function api(method, url, body) {
        const res = await fetch(url, {
            method,
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                "X-CSRF-TOKEN": csrf,
                "X-Requested-With": "XMLHttpRequest",
            },
            body: body ? JSON.stringify(body) : undefined,
        });
        if (res.status === 401 || res.status === 419) {
            location.href = "/login";
            throw new Error("Sesión expirada");
        }
        if (!res.ok) {
            let msg = "Error " + res.status;
            try {
                const j = await res.json();
                msg =
                    Object.values(j.errors || {}).flat()[0] || j.message || msg;
            } catch {}
            throw new Error(msg);
        }
        return res.json();
    }
    const notify = (m) => alert(m);
    const setSaved = (txt) => {
        const f = document.querySelector(".main__foot span");
        if (f) f.textContent = txt;
    };
    const tracked = async (fn) => {
        setSaved("Guardando…");
        try {
            const r = await fn();
            setSaved("✓ Todos los cambios guardados");
            return r;
        } catch (e) {
            setSaved("⚠ No se pudo guardar");
            notify(e.message);
            throw e;
        }
    };

    const visible = () =>
        events.filter(
            (e) =>
                activeCals.has(String(e.calendar_id)) &&
                (!query || norm(e.title).includes(query)),
        );

    const PE_FERIADOS = [
        [1, 1, "Año Nuevo"],
        [5, 1, "Día del Trabajo"],
        [6, 7, "Batalla de Arica y Día de la Bandera"],
        [6, 29, "San Pedro y San Pablo"],
        [7, 23, "Día de la Fuerza Aérea del Perú"],
        [7, 28, "Fiestas Patrias"],
        [7, 29, "Fiestas Patrias"],
        [8, 6, "Batalla de Junín"],
        [8, 30, "Santa Rosa de Lima"],
        [10, 8, "Combate de Angamos"],
        [11, 1, "Todos los Santos"],
        [12, 8, "Inmaculada Concepción"],
        [12, 9, "Batalla de Ayacucho"],
        [12, 25, "Navidad"],
    ];
    const PE_FESTIVIDADES = [
        [1, 18, "Aniversario de Lima"],
        [2, 14, "Día de San Valentín"],
        [3, 8, "Día de la Mujer"],
        [6, 24, "Día del Campesino"],
        [7, 6, "Día del Maestro"],
        [10, 31, "Día de la Canción Criolla"],
        [12, 24, "Nochebuena"],
        [12, 31, "Fin de año"],
    ];
    const nthSunday = (y, m, n) => {
        const d = new Date(y, m, 1);
        d.setDate(1 + ((7 - d.getDay()) % 7) + (n - 1) * 7);
        return d;
    };
    const easterSunday = (y) => {
        const a = y % 19,
            b = Math.floor(y / 100),
            c = y % 100,
            d = Math.floor(b / 4),
            e = b % 4;
        const f = Math.floor((b + 8) / 25),
            g = Math.floor((b - f + 1) / 3),
            h = (19 * a + b - d - g + 15) % 30;
        const i = Math.floor(c / 4),
            k = c % 4,
            l = (32 + 2 * e + 2 * i - h - k) % 7,
            m = Math.floor((a + 11 * h + 22 * l) / 451);
        const mo = Math.floor((h + l - 7 * m + 114) / 31),
            da = ((h + l - 7 * m + 114) % 31) + 1;
        return new Date(y, mo - 1, da);
    };
    const holCache = {};
    function holidaysOfYear(y) {
        if (holCache[y]) return holCache[y];
        const map = {};
        const add = (d, name, kind) => {
            const k = iso(d);
            (map[k] = map[k] || []).push({ name, kind });
        };
        PE_FERIADOS.forEach(([m, d, name]) =>
            add(new Date(y, m - 1, d), name, "feriado"),
        );
        PE_FESTIVIDADES.forEach(([m, d, name]) =>
            add(new Date(y, m - 1, d), name, "fest"),
        );
        const easter = easterSunday(y);
        add(addDays(easter, -3), "Jueves Santo", "feriado");
        add(addDays(easter, -2), "Viernes Santo", "feriado");
        add(addDays(easter, -7), "Domingo de Ramos", "fest");
        add(easter, "Domingo de Resurrección", "fest");
        add(nthSunday(y, 4, 2), "Día de la Madre", "fest");
        add(nthSunday(y, 5, 3), "Día del Padre", "fest");
        Object.values(map).forEach((l) =>
            l.sort(
                (a, b) =>
                    (a.kind === "feriado" ? 0 : 1) -
                    (b.kind === "feriado" ? 0 : 1),
            ),
        );
        return (holCache[y] = map);
    }
    const holidaysOn = (di) => {
        if (!showHol) return [];
        const list = holidaysOfYear(Number(di.slice(0, 4)))[di] || [];
        return query ? list.filter((h) => norm(h.name).includes(query)) : list;
    };
    const isFeriado = (di) => holidaysOn(di).some((h) => h.kind === "feriado");

    const calendar = $("calendar");

    let autoScroll = true;
    let scrollToMin = null;
    let newEventId = null;

    function renderMonth() {
        calendar.classList.toggle("animate-events", autoScroll);
        autoScroll = false;
        scrollToMin = null;
        newEventId = null;
        const y = cursor.getFullYear(),
            m = cursor.getMonth();
        const start = mondayOf(new Date(y, m, 1));
        const todayIso = iso(new Date());
        const list = visible();
        const hits = query ? new Set(searchDates()) : null;
        let html =
            '<div class="month">' +
            DOW.map((d) => `<div class="month__dow">${d}</div>`).join("");
        for (let i = 0; i < 42; i++) {
            const d = addDays(start, i),
                di = iso(d);
            const evs = list
                .filter((e) => e.date === di)
                .sort((a, b) => a.start.localeCompare(b.start));
            const match = hits && hits.has(di) ? "is-match" : "";
            const found = hits && di === focusDate ? "is-found" : "";
            html += `<div class="month__cell ${d.getMonth() !== m ? "is-out" : ""} ${di === todayIso ? "is-today" : ""} ${match} ${found}" data-date="${di}"><span>${d.getDate()}</span>`;
            holidaysOn(di).forEach((h) => {
                html += `<div class="month__hol${h.kind === "fest" ? " month__hol--fest" : ""}" title="${esc(h.name)}">${esc(h.name)}</div>`;
            });
            evs.slice(0, 3).forEach((e) => {
                const c = calById(e.calendar_id);
                html += `<div class="month__ev" style="--bar:${c ? c.color : "#7C8594"}">${esc(e.title)}</div>`;
            });
            if (evs.length > 3)
                html += `<div class="month__ev">+${evs.length - 3} más</div>`;
            html += "</div>";
        }
        calendar.innerHTML = html + "</div>";
        $("rangeTitle").textContent = `${MONTHS[m]} ${y}`;
        $("weekMeta").textContent = !query
            ? `${MONTHS[m]} ${y}`
            : hits.size
              ? `${hits.size} ${hits.size === 1 ? "día" : "días"} con resultados · Enter: siguiente`
              : "Sin resultados";
        const found = calendar.querySelector(".is-found");
        if (found) found.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }

    function updateFocusStats() {
        const y = cursor.getFullYear(),
            m = cursor.getMonth();
        const from = iso(new Date(y, m, 1)),
            to = iso(new Date(y, m + 1, 0));
        const hrs = events
            .filter((e) => {
                const c = calById(e.calendar_id);
                return c && c.is_focus && e.date >= from && e.date <= to;
            })
            .reduce((s, e) => s + (toMin(e.end) - toMin(e.start)) / 60, 0);
        $("focusPill").textContent = `◉ ${fmtH(hrs)} h de foco`;
        $("protectHours").textContent = `${fmtH(hrs)} h reservadas este mes`;
    }

    function render() {
        renderMonth();
        updateFocusStats();
    }

    const step = (dir) => {
        autoScroll = true;
        cursor = new Date(cursor.getFullYear(), cursor.getMonth() + dir, 1);
        render();
    };
    $("prevBtn").onclick = () => step(-1);
    $("nextBtn").onclick = () => step(1);
    $("todayBtn").onclick = () => {
        cursor = new Date();
        autoScroll = true;
        render();
    };

    // La búsqueda solo devuelve fechas del año actual (día y mes de este año).
    function searchDates() {
        if (!query) return [];
        const year = String(new Date().getFullYear());
        const out = new Set();
        events.forEach((e) => {
            if (
                e.date.startsWith(year) &&
                activeCals.has(String(e.calendar_id)) &&
                norm(e.title).includes(query)
            )
                out.add(e.date);
        });
        if (showHol) {
            Object.entries(holidaysOfYear(Number(year))).forEach(
                ([di, list]) => {
                    if (
                        list.some(
                            (h) =>
                                norm(h.name) !== "ano nuevo" &&
                                norm(h.name).includes(query),
                        )
                    )
                        out.add(di);
                },
            );
            // Excepción: "Año Nuevo" se busca en el año siguiente.
            Object.entries(holidaysOfYear(Number(year) + 1)).forEach(
                ([di, list]) => {
                    if (
                        list.some(
                            (h) =>
                                norm(h.name) === "ano nuevo" &&
                                norm(h.name).includes(query),
                        )
                    )
                        out.add(di);
                },
            );
        }
        return [...out].sort();
    }

    function jumpToMatch(next) {
        const dates = searchDates();
        if (!dates.length) {
            focusDate = null;
            return;
        }
        const cur = `${cursor.getFullYear()}-${pad(cursor.getMonth() + 1)}`;
        if (next) {
            focusDate = dates.find((d) => d > (focusDate || "")) || dates[0];
        } else if (
            focusDate &&
            dates.includes(focusDate) &&
            focusDate.startsWith(cur)
        ) {
            return;
        } else {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const dist = (d) => Math.abs(new Date(d + "T00:00:00") - today);
            focusDate =
                dates.find((d) => d.startsWith(cur)) ||
                dates.reduce((a, b) => (dist(b) < dist(a) ? b : a));
        }
        const [y, m] = focusDate.split("-").map(Number);
        cursor = new Date(y, m - 1, 1);
    }

    const monthOf = (d) => `${d.getFullYear()}-${d.getMonth()}`;
    $("searchInput").addEventListener("input", (e) => {
        const before = monthOf(cursor);
        query = norm(e.target.value.trim());
        if (query) jumpToMatch(false);
        else {
            focusDate = null;
            cursor = new Date();
        }
        autoScroll = monthOf(cursor) !== before;
        render();
        renderTasks();
        renderNoteList();
    });
    $("searchInput").addEventListener("keydown", (e) => {
        if (e.key !== "Enter" || !query) return;
        e.preventDefault();
        autoScroll = true;
        jumpToMatch(true);
        render();
    });
    document.addEventListener("keydown", (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
            e.preventDefault();
            $("searchInput").focus();
        }
    });

    calendar.addEventListener("click", (e) => {
        const cell = e.target.closest(".month__cell");
        if (cell) openDay(cell.dataset.date);
    });

    const SWATCHES = [
        "#DEDEE6",
        "#C3C3C3",
        "#7C8594",
        "#4D6C9B",
        "#6EA8FE",
        "#5EEAD4",
        "#86EFAC",
        "#FBBF24",
        "#F9A8D4",
        "#A78BFA",
    ];
    const calModal = $("calModal"),
        calForm = $("calForm");
    let editingCalId = null;
    let afterCalSave = null;

    function renderCalList() {
        const holItem = `
      <li class="cals__hol">
        <label title="Feriados nacionales y fechas especiales del Perú">
          <input type="checkbox" data-hol ${showHol ? "checked" : ""}>
          <i style="--cal:#F87171"></i><span>Feriados Perú</span>
        </label>
      </li>`;
        $("calList").innerHTML =
            holItem +
            (calendars.length
                ? calendars
                      .map(
                          (c) => `
          <li data-id="${c.id}">
            <label>
              <input type="checkbox" data-cal="${c.id}" ${activeCals.has(String(c.id)) ? "checked" : ""}>
              <i style="--cal:${c.color}"></i><span>${esc(c.name)}</span>
            </label>
            <span class="cal-actions">
              <button type="button" data-edit title="Editar" aria-label="Editar calendario">✎</button>
              <button type="button" data-del title="Eliminar" aria-label="Eliminar calendario">✕</button>
            </span>
          </li>`,
                      )
                      .join("")
                : '<li class="cals__empty">Aún no tienes calendarios. Pulsa + para crear el primero.</li>');
    }

    function renderEventCalSelect(selectedId) {
        const sel = $("eventCal");
        if (!calendars.length) {
            sel.innerHTML =
                '<option value="">— Crea tu primer calendario —</option>';
            sel.disabled = true;
            return;
        }
        sel.disabled = false;
        sel.innerHTML = calendars
            .map((c) => `<option value="${c.id}">${esc(c.name)}</option>`)
            .join("");
        sel.value = String(selectedId ?? calendars[0].id);
    }

    function setSwatch(color) {
        $("calColor").value = color;
        $("calPicker").value = color.toLowerCase();
        $("calColors")
            .querySelectorAll(".swatch")
            .forEach((b) =>
                b.classList.toggle(
                    "is-selected",
                    b.dataset.color.toLowerCase() === color.toLowerCase(),
                ),
            );
    }

    function openCalModal(cal, after) {
        editingCalId = cal ? cal.id : null;
        afterCalSave = after || null;
        $("calModalTitle").textContent = cal
            ? "Editar calendario"
            : "Nuevo calendario";
        $("calName").value = cal ? cal.name : "";
        $("calFocus").checked = cal ? !!cal.is_focus : false;
        $("calError").textContent = "";
        $("calColors").innerHTML = SWATCHES.map(
            (c) =>
                `<button type="button" class="swatch" style="--sw:${c}" data-color="${c}" aria-label="Color ${c}"></button>`,
        ).join("");
        setSwatch(cal ? cal.color : SWATCHES[3]);
        calModal.hidden = false;
        $("calName").focus();
    }
    const closeCalModal = () => {
        calModal.hidden = true;
        afterCalSave = null;
    };

    $("addCalBtn").onclick = () => openCalModal();
    $("cancelCal").onclick = closeCalModal;
    calModal.addEventListener("click", (e) => {
        if (e.target === calModal) closeCalModal();
    });
    $("calColors").addEventListener("click", (e) => {
        const b = e.target.closest(".swatch");
        if (b) setSwatch(b.dataset.color);
    });
    $("calPicker").addEventListener("input", (e) => setSwatch(e.target.value));

    calForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const name = $("calName").value.trim();
        if (!name) {
            $("calError").textContent = "Escribe un nombre para el calendario.";
            $("calName").focus();
            return;
        }
        const body = {
            name,
            color: $("calColor").value,
            is_focus: $("calFocus").checked,
        };
        try {
            let saved;
            if (editingCalId) {
                saved = await tracked(() =>
                    api("PATCH", `/api/calendars/${editingCalId}`, body),
                );
                calendars = calendars.map((c) =>
                    String(c.id) === String(saved.id) ? saved : c,
                );
            } else {
                saved = await tracked(() =>
                    api("POST", "/api/calendars", body),
                );
                calendars.push(saved);
                activeCals.add(String(saved.id));
                saveActiveCals();
            }
            renderCalList();
            renderEventCalSelect(saved.id);
            render();
            const done = afterCalSave;
            closeCalModal();
            if (done) done(saved);
        } catch {}
    });

    $("calList").addEventListener("change", (e) => {
        if (e.target.dataset.hol !== undefined) {
            showHol = e.target.checked;
            store.set("savia.holidays", showHol);
            render();
            return;
        }
        const id = e.target.dataset.cal;
        if (!id) return;
        e.target.checked
            ? activeCals.add(String(id))
            : activeCals.delete(String(id));
        saveActiveCals();
        render();
    });
    $("calList").addEventListener("click", (e) => {
        const li = e.target.closest("li[data-id]");
        if (!li) return;
        const cal = calById(li.dataset.id);
        if (!cal) return;
        if (e.target.closest("[data-edit]")) {
            openCalModal(cal);
            return;
        }
        if (e.target.closest("[data-del]")) {
            const n = events.filter(
                (x) => String(x.calendar_id) === String(cal.id),
            ).length;
            const extra = n ? ` y sus ${n} bloque${n === 1 ? "" : "s"}` : "";
            if (!confirm(`¿Eliminar el calendario "${cal.name}"${extra}?`))
                return;
            tracked(() => api("DELETE", `/api/calendars/${cal.id}`))
                .then(() => {
                    calendars = calendars.filter((c) => c !== cal);
                    events = events.filter(
                        (x) => String(x.calendar_id) !== String(cal.id),
                    );
                    activeCals.delete(String(cal.id));
                    saveActiveCals();
                    renderCalList();
                    renderEventCalSelect();
                    render();
                })
                .catch(() => {});
        }
    });

    const modal = $("eventModal"),
        form = $("eventForm");
    function openModal(date) {
        if (!calendars.length) {
            openCalModal(null, () => openModal(date));
            return;
        }
        form.reset();
        form.date.value = date || iso(new Date());
        renderEventCalSelect();
        $("eventError").textContent = "";
        modal.hidden = false;
        form.title.focus();
    }
    const closeModal = () => {
        modal.hidden = true;
    };
    $("addEventBtn").onclick = () => openModal();
    $("cancelEvent").onclick = closeModal;
    $("newCalInEvent").onclick = () =>
        openCalModal(null, (saved) => renderEventCalSelect(saved.id));
    modal.addEventListener("click", (e) => {
        if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", (e) => {
        if (e.key !== "Escape") return;
        if (!calModal.hidden)
            closeCalModal();
        else if (!modal.hidden) closeModal();
        else closeDay();
    });

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const d = Object.fromEntries(new FormData(form));
        if (!d.calendar_id) {
            $("eventError").textContent = "Elige o crea un calendario.";
            return;
        }
        if (toMin(d.end) <= toMin(d.start)) {
            $("eventError").textContent =
                "La hora de fin debe ser posterior al inicio.";
            return;
        }
        try {
            const saved = await tracked(() =>
                api("POST", "/api/events", { ...d, title: d.title.trim() }),
            );
            events.push({ ...saved, date: normDate(saved.date) });
            newEventId = saved.id;
            cursor = new Date(d.date + "T00:00:00");
            autoScroll = true;
            scrollToMin = toMin(d.start) - 60;
            activeCals.add(String(saved.calendar_id));
            saveActiveCals();
            renderCalList();
            closeModal();
            render();
            if (location.hash !== "#agenda") location.hash = "agenda";
        } catch {}
    });

    const DAYS_LONG = [
        "domingo",
        "lunes",
        "martes",
        "miércoles",
        "jueves",
        "viernes",
        "sábado",
    ];
    const dayModal = document.createElement("div");
    dayModal.className = "modal";
    dayModal.id = "dayModal";
    dayModal.hidden = true;
    dayModal.innerHTML = `
    <div class=\"modal__box day-box\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"dayTitle\">
      <div class=\"day-box__head\">
        <div><h3 id=\"dayTitle\"></h3><p id=\"daySub\"></p></div>
        <button type=\"button\" class=\"icon-btn\" id=\"dayClose\" aria-label=\"Cerrar\">✕</button>
      </div>
      <div class=\"day-hols\" id=\"dayHols\"></div>
      <ul class=\"day-list\" id=\"dayList\"></ul>
      <div class=\"modal__actions\">
        <button type=\"button\" class=\"btn btn--primary btn--sm\" id=\"dayAdd\">+ Agendar en este día</button>
      </div>
    </div>`;
    root.appendChild(dayModal);
    let dayOpen = null;

    function renderDay() {
        if (!dayOpen) return;
        const [y, m, d] = dayOpen.split("-").map(Number);
        const list = visible()
            .filter((e) => e.date === dayOpen)
            .sort(
                (a, b) =>
                    a.start.localeCompare(b.start) ||
                    a.end.localeCompare(b.end),
            );
        const hidden =
            events.filter((e) => e.date === dayOpen).length - list.length;

        $("dayTitle").textContent =
            `${DAYS_LONG[new Date(y, m - 1, d).getDay()]} ${d} de ${MONTHS[m - 1].toLowerCase()}`;
        $("daySub").textContent =
            (list.length === 1 ? "1 actividad" : `${list.length} actividades`) +
            (hidden > 0
                ? ` · ${hidden} oculta${hidden === 1 ? "" : "s"} por los filtros`
                : "");
        $("dayHols").innerHTML = holidaysOn(dayOpen)
            .map(
                (h) =>
                    `<span class=\"hol-chip${h.kind === "fest" ? " hol-chip--fest" : ""}\">${esc(h.name)}</span>`,
            )
            .join("");
        $("dayList").innerHTML = list.length
            ? list
                  .map((e) => {
                      const c = calById(e.calendar_id);
                      return `<li data-id=\"${e.id}\" style=\"--bar:${c ? c.color : "#7C8594"}\">
            <span class=\"day-list__time\">${e.start} – ${e.end}</span>
            <div><strong>${esc(e.title)}</strong>${c ? `<small>${esc(c.name)}</small>` : ""}</div>
            <button type=\"button\" class=\"day-list__del\" data-del title=\"Eliminar\" aria-label=\"Eliminar bloque\">✕</button>
          </li>`;
                  })
                  .join("")
            : '<li class=\"day-list__empty\">No hay actividades este día.</li>';
    }

    function openDay(date) {
        dayOpen = date;
        renderDay();
        dayModal.hidden = false;
        $("dayClose").focus();
    }
    function closeDay() {
        dayModal.hidden = true;
        dayOpen = null;
    }

    $("dayClose").onclick = closeDay;
    dayModal.addEventListener("click", (e) => {
        if (e.target === dayModal) closeDay();
    });
    $("dayAdd").onclick = () => {
        const d = dayOpen;
        closeDay();
        openModal(d);
    };
    $("dayList").addEventListener("click", (e) => {
        const btn = e.target.closest("[data-del]");
        if (!btn) return;
        const li = btn.closest("li[data-id]");
        const item = li && events.find((x) => String(x.id) === li.dataset.id);
        if (!item || !confirm(`¿Eliminar \"${item.title}\"?`)) return;
        tracked(() => api("DELETE", `/api/events/${item.id}`))
            .then(() => {
                events = events.filter((x) => x.id !== item.id);
                renderDay();
                render();
            })
            .catch(() => {});
    });

    const taskList = $("taskList");
    let taskFilter = "all";
    let flashTaskId = null;

    const taskHTML = (t, full) => `
    <li class="${t.done ? "is-done" : ""}${t._new ? " is-new" : ""}${String(t.id) === String(flashTaskId) ? " just-toggled" : ""}" data-id="${t.id}">
      <span class="box"></span>
      <div><strong>${esc(t.title)}</strong><small>${t.done ? "Completada" : esc(t.meta)}</small></div>
      ${full ? '<button type="button" class="task-del" data-del title="Eliminar tarea" aria-label="Eliminar tarea">✕</button>' : ""}
    </li>`;

    function renderTasks() {
        const pending = tasks.filter((t) => !t.done).length;
        taskList.innerHTML = tasks.map((t) => taskHTML(t, false)).join("");
        $("taskBadge").textContent = pending;
        $("navTaskCount").textContent = pending;

        const shown = tasks.filter(
            (t) =>
                (taskFilter === "all" ||
                    (taskFilter === "pending" ? !t.done : t.done)) &&
                (!query || norm(t.title).includes(query)),
        );
        $("tasksFull").innerHTML = shown.length
            ? shown.map((t) => taskHTML(t, true)).join("")
            : '<li class="empty">No hay tareas aquí.</li>';
        $("tasksSummary").textContent =
            `${pending} pendientes · ${tasks.length - pending} completadas`;
        tasks.forEach((t) => {
            delete t._new;
        });
        flashTaskId = null;
    }

    const findTask = (id) => tasks.find((x) => String(x.id) === String(id));

    function toggleTask(id) {
        const t = findTask(id);
        if (!t) return;
        tracked(() => api("PATCH", `/api/tasks/${t.id}`, { done: !t.done }))
            .then((saved) => {
                t.done = saved.done;
                flashTaskId = t.id;
                renderTasks();
            })
            .catch(() => {});
    }

    function removeTask(id) {
        const t = findTask(id);
        if (!t || !confirm(`¿Eliminar "${t.title}"?`)) return;
        tracked(() => api("DELETE", `/api/tasks/${t.id}`))
            .then(() => {
                tasks = tasks.filter((x) => x !== t);
                renderTasks();
            })
            .catch(() => {});
    }

    async function addTask(input) {
        const title = input.value.trim();
        if (!title) return;
        try {
            const saved = await tracked(() =>
                api("POST", "/api/tasks", { title, meta: "Hoy · Personal" }),
            );
            tasks.unshift({ ...saved, _new: true });
            input.value = "";
            renderTasks();
        } catch {}
    }

    const onTaskClick = (e) => {
        const li = e.target.closest("li[data-id]");
        if (!li) return;
        if (e.target.closest("[data-del]")) removeTask(li.dataset.id);
        else toggleTask(li.dataset.id);
    };
    taskList.addEventListener("click", onTaskClick);
    $("tasksFull").addEventListener("click", onTaskClick);
    $("taskForm").addEventListener("submit", (e) => {
        e.preventDefault();
        addTask($("taskInput"));
    });
    $("taskFormFull").addEventListener("submit", (e) => {
        e.preventDefault();
        addTask($("taskInputFull"));
    });
    $("taskFilter").addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        taskFilter = b.dataset.filter;
        $("taskFilter")
            .querySelectorAll("button")
            .forEach((x) => x.classList.toggle("is-active", x === b));
        renderTasks();
    });

    const todayKey = () => iso(new Date());
    const panelNotes = $("notes"),
        editor = $("noteEditor"),
        noteDate = $("noteDate");
    const DEFAULT_NOTE = panelNotes.value;
    let currentNote = todayKey();
    const noteTimers = {};
    if (typeof notesMap[todayKey()] === "string")
        panelNotes.value = notesMap[todayKey()];

    const setNoteStatus = (txt) => {
        $("notesMeta").textContent = txt;
        $("noteMeta").textContent = txt;
    };
    const DAYS_ES = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
    const fmtLong = (d) => {
        const [y, m, dd] = d.split("-").map(Number);
        return `${DAYS_ES[new Date(y, m - 1, dd).getDay()]}, ${dd} ${MONTHS[m - 1].slice(0, 3).toLowerCase()} ${y}`;
    };
    const preview = (b) =>
        (b || "")
            .split("\n")
            .map((l) => l.replace(/^#+\s*/, "").trim())
            .find(Boolean) || "Nota vacía";

    function saveNote(date, body) {
        notesMap[date] = body;
        setNoteStatus("Markdown · Guardando…");
        clearTimeout(noteTimers[date]);
        noteTimers[date] = setTimeout(async () => {
            try {
                await api("PUT", `/api/notes/${date}`, { body });
                setNoteStatus("Markdown · Guardado");
            } catch {
                setNoteStatus("Markdown · ⚠ Sin guardar");
            }
        }, 600);
        renderNoteList();
    }

    function renderNoteList() {
        const dates = Object.keys(notesMap)
            .filter((d) => !query || norm(notesMap[d] || "").includes(query))
            .sort()
            .reverse();
        $("noteList").innerHTML = dates.length
            ? dates
                  .map(
                      (
                          d,
                      ) => `<li class="${d === currentNote ? "is-active" : ""}" data-date="${d}">
            <b>${fmtLong(d)}</b><span>${esc(preview(notesMap[d]))}</span></li>`,
                  )
                  .join("")
            : '<li class="empty">Aún no hay notas.</li>';
    }

    function openNote(date) {
        currentNote = date;
        noteDate.value = date;
        editor.value =
            typeof notesMap[date] === "string"
                ? notesMap[date]
                : date === todayKey()
                  ? panelNotes.value
                  : "";
        renderNoteList();
    }

    panelNotes.addEventListener("input", () => {
        saveNote(todayKey(), panelNotes.value);
        if (currentNote === todayKey()) editor.value = panelNotes.value;
    });
    editor.addEventListener("input", () => {
        saveNote(currentNote, editor.value);
        if (currentNote === todayKey()) panelNotes.value = editor.value;
    });
    $("noteList").addEventListener("click", (e) => {
        const li = e.target.closest("li[data-date]");
        if (li) openNote(li.dataset.date);
    });
    noteDate.addEventListener("change", () => {
        if (noteDate.value) openNote(noteDate.value);
    });
    $("noteToday").onclick = () => openNote(todayKey());
    $("noteDelete").onclick = () => {
        const d = currentNote;
        if (typeof notesMap[d] !== "string") {
            editor.value = "";
            return;
        }
        if (!confirm(`¿Eliminar la nota del ${fmtLong(d)}?`)) return;
        clearTimeout(noteTimers[d]);
        tracked(() => api("DELETE", `/api/notes/${d}`))
            .then(() => {
                delete notesMap[d];
                if (d === todayKey()) panelNotes.value = DEFAULT_NOTE;
                openNote(d);
            })
            .catch(() => {});
    };

    const VIEWS = ["agenda", "tareas", "notas"];
    function showView(name) {
        if (!VIEWS.includes(name)) name = "agenda";
        VIEWS.forEach((v) => {
            $("view-" + v).hidden = v !== name;
        });
        const cur = $("view-" + name);
        cur.classList.remove("view-enter");
        void cur.offsetWidth;
        cur.classList.add("view-enter");
        document
            .querySelectorAll(".nav__item")
            .forEach((a) =>
                a.classList.toggle("is-active", a.dataset.view === name),
            );
        if (name === "agenda") {
            autoScroll = true;
            render();
        }
        if (name === "notas") openNote(currentNote);
        if (name === "tareas") renderTasks();
    }
    window.addEventListener("hashchange", () =>
        showView(location.hash.slice(1)),
    );

    const now = new Date();
    const dayName = ["DOM", "LUN", "MAR", "MIÉRCOLES", "JUE", "VIE", "SAB"];
    const longDays = [
        "DOMINGO",
        "LUNES",
        "MARTES",
        "MIÉRCOLES",
        "JUEVES",
        "VIERNES",
        "SÁBADO",
    ];
    $("todayLabel").textContent =
        `${longDays[now.getDay()]}, ${now.getDate()} ${MONTHS[now.getMonth()].slice(0, 3).toUpperCase()}.`;
    $("logoutBtn").onclick = () => $("logoutForm").submit();

    renderCalList();
    renderEventCalSelect();
    renderTasks();
    renderNoteList();
    render();
    showView(location.hash.slice(1));
})();