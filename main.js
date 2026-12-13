// =========================================================
// main.js — interacciones del portafolio
// =========================================================

// ---------- 1. Menú hamburguesa (celular) ----------
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');

// Abre o cierra el menú y actualiza aria-expanded (para lectores de pantalla)
function toggleMenu(forceClose = false) {
  const isOpen = forceClose ? false : !navMenu.classList.contains('is-open');
  navMenu.classList.toggle('is-open', isOpen);
  navToggle.setAttribute('aria-expanded', String(isOpen));
  navToggle.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
}

navToggle.addEventListener('click', () => toggleMenu());

// Al tocar cualquier link del menú, se cierra (útil en celular)
navMenu.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => toggleMenu(true));
});

// ---------- 2. Sombra en el nav al scrollear ----------
const nav = document.querySelector('.nav');

window.addEventListener('scroll', () => {
  // Si bajamos más de 10px, agregamos la clase que pone la línea inferior
  nav.classList.toggle('is-scrolled', window.scrollY > 10);
});

// ---------- 3. Link activo según la sección visible ----------
const navLinks = document.querySelectorAll('.nav__link');
const sections = document.querySelectorAll('main section[id]');

// IntersectionObserver avisa cuando una sección entra en pantalla
const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;
      navLinks.forEach((link) => {
        // Marca como activo solo el link cuyo href coincide con la sección
        link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
      });
    });
  },
  // La sección cuenta como "visible" cuando cruza la zona media de la pantalla
  { rootMargin: '-45% 0px -50% 0px' }
);

sections.forEach((section) => sectionObserver.observe(section));

// ---------- 4. Animación de aparición al scrollear ----------
const revealElements = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target); // se anima una sola vez
      }
    });
  },
  { threshold: 0.12 }
);

revealElements.forEach((el) => revealObserver.observe(el));

// ---------- 5. Año actual en el footer ----------
document.getElementById('year').textContent = new Date().getFullYear();

// ---------- 6. Escalar las vistas previas de los proyectos ----------
// Cada iframe mide 1280px de ancho (como una pantalla de escritorio).
// Acá calculamos cuánto achicarlo para que entre justo en la tarjeta.
const previewScreens = document.querySelectorAll('.preview__screen');

// ResizeObserver se ejecuta cada vez que cambia el ancho de la tarjeta
// (al cargar, al agrandar/achicar la ventana o al girar el celular)
const previewObserver = new ResizeObserver((entries) => {
  entries.forEach((entry) => {
    const scale = entry.contentRect.width / 1280;
    entry.target.style.setProperty('--scale', scale);
  });
});

previewScreens.forEach((screen) => previewObserver.observe(screen));

// ---------- 7. Parallax del hero ----------
// Si la persona desactivó las animaciones en su sistema, no hacemos nada (accesibilidad)
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!reduceMotion) {
  const hero = document.querySelector('.hero');
  const heroBg = document.querySelector('.hero__bg');                    // la imagen de fondo
  const floaters = document.querySelectorAll('.floaters [data-speed]');  // tarjetitas y terminales

  // Guardamos la posición del mouse (de -0.5 a 0.5) y cuánto se scrolleó
  let mouseX = 0;
  let mouseY = 0;
  let scroll = 0;
  let ticking = false; // evita recalcular más veces de las necesarias

  // Mueve todas las capas según el mouse y el scroll
  function updateParallax() {
    // Fondo: baja a menos velocidad que la página (0.35) → da sensación de que está lejos.
    // También se mueve un poquito con el mouse (8px como máximo).
    const bgX = mouseX * -16;
    const bgY = scroll * 0.35 + mouseY * -16;
    heroBg.style.transform = `translate3d(${bgX}px, ${bgY}px, 0)`;

    // Tarjetitas y terminales: cada una se mueve según su data-speed → unas parecen más cerca que otras
    floaters.forEach((el) => {
      const speed = parseFloat(el.dataset.speed);   // lee el data-speed del HTML
      const x = mouseX * speed * 40;
      const y = mouseY * speed * 40 - scroll * speed * 0.25;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    });

    ticking = false;
  }

  // requestAnimationFrame dibuja en el próximo "cuadro" de la pantalla (movimiento suave)
  function requestUpdate() {
    if (!ticking) {
      requestAnimationFrame(updateParallax);
      ticking = true;
    }
  }

  // Movimiento del mouse: solo cuando está encima del hero
  hero.addEventListener('mousemove', (e) => {
    const rect = hero.getBoundingClientRect();          // tamaño y posición del hero
    mouseX = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 (izquierda) a 0.5 (derecha)
    mouseY = (e.clientY - rect.top) / rect.height - 0.5; // -0.5 (arriba) a 0.5 (abajo)
    requestUpdate();
  });

  // Cuando el mouse sale del hero, todo vuelve a su lugar
  hero.addEventListener('mouseleave', () => {
    mouseX = 0;
    mouseY = 0;
    requestUpdate();
  });

  // Scroll: solo calculamos mientras el hero está a la vista (ahorra recursos)
  window.addEventListener('scroll', () => {
    if (window.scrollY < hero.offsetHeight + 200) {
      scroll = window.scrollY;
      requestUpdate();
    }
  }, { passive: true }); // passive: no bloquea el scroll, va más fluido
}

// ---------- 8. Terminales que escriben solas ----------
// Guiones de cada terminal: cada línea tiene el texto (t) y el tipo (c), que define el color.
const terminalScripts = {
  tests: [
    { t: '$ npm run test', c: 'cmd' },
    { t: 'Running 24 tests...', c: 'dim' },
    { t: '✓ login con credenciales válidas', c: 'ok' },
    { t: '✓ agregar producto al carrito', c: 'ok' },
    { t: '✓ checkout genera la orden', c: 'ok' },
    { t: '✗ cupón vencido → BUG-142', c: 'err' },
    { t: 'Tests: 23 passed, 1 failed', c: 'sum' },
  ],
  api: [
    { t: '$ GET /api/products', c: 'cmd' },
    { t: '200 OK · 142 ms', c: 'ok' },
    { t: '$ POST /api/orders', c: 'cmd' },
    { t: '201 Created · 98 ms', c: 'ok' },
    { t: '$ GET /api/orders (sin token)', c: 'cmd' },
    { t: '401 Unauthorized · esperado ✓', c: 'warn' },
  ],
};

// Pausa: devuelve una promesa que se resuelve después de "ms" milisegundos
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Escribe todas las líneas de un guion en una terminal, y vuelve a empezar (loop infinito)
async function runTerminal(body, lines, startDelay) {
  // Si la persona prefiere menos movimiento: mostramos todo el texto de una, sin animar
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    body.innerHTML = lines.map((l) => `<div class="line--${l.c}">${l.t}</div>`).join('');
    return;
  }

  await wait(startDelay); // cada terminal arranca en un momento distinto

  while (true) {
    body.innerHTML = ''; // limpiamos la terminal para empezar de nuevo

    for (const line of lines) {
      // Creamos un renglón nuevo con su color
      const row = document.createElement('div');
      row.className = `line--${line.c}`;
      body.appendChild(row);

      // El cursor se mueve al renglón actual
      const cursor = document.createElement('span');
      cursor.className = 'cursor';

      if (line.c === 'cmd') {
        // Los comandos se "tipean" letra por letra, como si alguien escribiera
        for (const char of line.t) {
          row.textContent += char;
          row.appendChild(cursor);
          await wait(45 + Math.random() * 40); // velocidad un poco irregular = más realista
        }
        await wait(350);
      } else {
        // Las respuestas aparecen de golpe, como la salida real de un programa
        await wait(420);
        row.textContent = line.t;
        row.appendChild(cursor);
      }
      cursor.remove(); // sacamos el cursor antes de pasar a la línea siguiente
    }

    await wait(2600); // pausa al final para que se pueda leer el resultado
  }
}

// Arrancamos cada terminal con su guion (el de API arranca 1,5 segundos después)
document.querySelectorAll('.terminal__body').forEach((body, i) => {
  const lines = terminalScripts[body.dataset.script];
  if (lines) runTerminal(body, lines, i * 1500);
});