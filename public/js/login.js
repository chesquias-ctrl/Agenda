// ============ Savia · login ============
(() => {
  const form = document.getElementById('loginForm');
  const email = document.getElementById('email');
  const password = document.getElementById('password');
  const toggle = document.getElementById('togglePassword');
  const btn = document.getElementById('loginBtn');

  const setError = (input, msg) => {
    const box = input.closest('.field');
    const el = box.querySelector('.input');
    if (msg) { el.classList.remove('is-invalid'); void el.offsetWidth; }   // reinicia la animación
    el.classList.toggle('is-invalid', !!msg);
    box.querySelector('.field__error').textContent = msg || '';
  };

  // Mostrar / ocultar contraseña
  toggle.addEventListener('click', () => {
    const show = password.type === 'password';
    password.type = show ? 'text' : 'password';
    toggle.setAttribute('aria-label', show ? 'Ocultar contraseña' : 'Mostrar contraseña');
  });

  // Validación en cliente
  const validate = () => {
    let ok = true;
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.value.trim()) { setError(email, 'Escribe tu correo electrónico.'); ok = false; }
    else if (!re.test(email.value)) { setError(email, 'El correo no es válido.'); ok = false; }
    else setError(email);

    if (!password.value) { setError(password, 'Escribe tu contraseña.'); ok = false; }
    else setError(password);
    return ok;
  };

  [email, password].forEach(i => i.addEventListener('input', () => setError(i)));

  form.addEventListener('submit', (e) => {
    if (!validate()) { e.preventDefault(); return; }
    btn.disabled = true;
    btn.querySelector('span').textContent = 'Entrando…';
  });

  // Animación de los números de la derecha
  document.querySelectorAll('[data-count]').forEach(el => {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const decimals = String(target).includes('.') ? 1 : 0;
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min((t - t0) / 900, 1);
      const v = target * (1 - Math.pow(1 - p, 3));
      el.textContent = v.toFixed(decimals).replace('.', ',') + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
})();
