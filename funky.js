/* =========================================================
   XV FUNKY GARDEN PARTY — lógica de la invitación (invitavale.com)
   ========================================================= */

// ---------- DATOS QUE SE EDITAN POR CLIENTE ----------
const CONFIG = {
    fechaEvento: '2027-02-13T15:30:00',          // fecha y hora de la fiesta (cuenta regresiva)
    fechaFin:    '2027-02-13T21:30:00',          // para "Agendar" en el calendario
    titulo:      'XV Años de Lia Valentina · Funky Garden Party',
    lugarNombre: 'Villa [Nombre]',               // ← nombre de la villa
    lugarZona:   'Punta Cana',
    mapa:        'https://maps.app.goo.gl/ff1iddVJnc4Lwgoj8',               // ← link de la villa
    encuentro:   'https://www.google.com/maps/search/?api=1&query=BlueMall%20Punta%20Cana',  // punto de encuentro del autobús
    whatsapp:    '1809XXXXXXX',                  // ← número para confirmar (solo dígitos, con 1 delante)
    pases:       2,                              // personas por invitación si el enlace no trae ?p=
    banco: {                                     // ← datos de la cuenta de ahorros de Lia
        banco:    'Banco BHD',
        tipo:     'Cuenta de ahorros RD$',
        cuenta:   '42729160019',
        estandar: 'DO02BCBH00000000042729160019',
        titular:  'Lidice Almodovar',
        correo:   'lidicealmodovar@gmail.com'
    }
};

let isPlaying = false;
let userPausedMusic = false;
let guest = { name: '', seats: CONFIG.pases };

document.addEventListener('DOMContentLoaded', () => {
    setupGuest();
    setupData();
    setupLinks();
    initializeCountdown();
    initializeIntro();
    addGlitter();
    addDiscoLights();
    addPetals();
    setupScrollReveal();
    const audio = document.getElementById('bgMusic');
    document.getElementById('musicToggle').addEventListener('click', toggleMusic);
    audio.addEventListener('playing', () => { isPlaying = true; updateMusicIcon(); });
    audio.addEventListener('pause', () => { isPlaying = false; updateMusicIcon(); });
    updateMusicIcon();
});

// ---------- Pase de invitado por enlace ----------
// Ejemplo: index.html?n=Familia%20Pérez&p=2   (n = nombre, p = cantidad de personas)
// Sin nombre, la tarjeta del pase se oculta.
function setupGuest() {
    const q = new URLSearchParams(location.search);
    const name = q.get('n') || q.get('invitado');
    const seats = parseInt(q.get('p') || q.get('pases'), 10);
    if (seats > 0) guest.seats = seats;
    const txt = guest.seats === 1 ? '1 persona' : guest.seats + ' personas';
    document.getElementById('rsvpSeats').textContent = txt;
    const pase = document.getElementById('pase');
    if (!name) {
        if (!document.documentElement.dataset.demo) pase.style.display = 'none';
        return;
    }
    guest.name = name;
    document.getElementById('guestName').textContent = name;
    document.getElementById('guestSeats').textContent = guest.seats;
    document.getElementById('guestSeatsTxt').textContent = guest.seats === 1 ? 'persona' : 'personas';
}

function setupData() {
    document.getElementById('lugarNombre').textContent = CONFIG.lugarNombre;
    document.getElementById('lugarZona').textContent = CONFIG.lugarZona;
    const b = CONFIG.banco;
    document.getElementById('bBanco').textContent = b.banco;
    document.getElementById('bTipo').textContent = b.tipo;
    document.getElementById('bCuenta').textContent = b.cuenta;
    document.getElementById('bTitular').textContent = b.titular;
    document.getElementById('bEstandar').textContent = b.estandar;
    document.getElementById('bCorreo').textContent = b.correo;
}

// ---------- Intro: sobre que se abre y pluma que escribe ----------
function initializeIntro() {
    const intro = document.getElementById('intro');
    const audio = document.getElementById('bgMusic');
    const root = document.documentElement;
    if (!intro) { root.classList.remove('intro-lock'); return; }
    const env = document.getElementById('ieEnv');
    const letter = document.getElementById('ieLetter');
    const pluma = document.getElementById('iePluma');
    const entrar = document.getElementById('ieEntrar');
    const lines = [...intro.querySelectorAll('.ie-l span')];
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let started = false, finished = false, writingDone = false;
    const wait = (ms) => new Promise(r => setTimeout(r, reduce ? Math.min(ms, 60) : ms));

    const finish = () => {
        if (finished) return;
        finished = true;
        window.scrollTo(0, 0);
        intro.classList.add('is-leaving');
        root.classList.remove('intro-lock');
        root.classList.add('intro-done');
        setTimeout(() => intro.remove(), 1700);
        subirMusica(audio);
    };

    // coloca la carta en el centro de la pantalla, del tamaño que quepa
    const centerLetter = () => {
        const pr = document.getElementById('iePocket').getBoundingClientRect();
        const w = letter.offsetWidth, h = letter.offsetHeight;
        const cx = pr.left + letter.offsetLeft + w / 2;
        const cy = pr.top + letter.offsetTop + h / 2 - h * 0.62;
        const s = Math.min((innerWidth * 0.92) / w, (innerHeight * 0.86) / h, 1.5);
        letter.style.transform = `translate(${innerWidth / 2 - cx}px, ${innerHeight / 2 - cy}px) translateY(-62%) scale(${s})`;
    };

    const write = (span) => new Promise(resolve => {
        const dur = reduce ? 1 : Math.max(600, span.textContent.length * 44);
        const t0 = performance.now();
        span.parentElement.classList.add('on');
        const step = (now) => {
            const p = Math.min(1, (now - t0) / dur);
            span.style.clipPath = `inset(-20% ${((1 - p) * 100).toFixed(2)}% -30% 0)`;
            const r = span.getBoundingClientRect();
            const x = r.left + r.width * p;
            const y = r.top + r.height * 0.75 + Math.sin(now / 55) * 2.5;
            pluma.style.transform = `translate(${x}px, ${y - pluma.offsetHeight}px) rotate(${Math.sin(now / 90) * 4}deg)`;
            if (p < 1) requestAnimationFrame(step); else resolve();
        };
        requestAnimationFrame(step);
    });

    const start = async () => {
        if (started) return;
        started = true;
        intro.classList.add('is-open');
        document.getElementById('musicPlayer').style.display = 'block';
        if (audio) {
            try { audio.currentTime = 0; audio.volume = 0.5; } catch (e) {}
            audio.muted = false;
            const pa = audio.play();
            if (pa && pa.catch) pa.catch(() => {});
        }
        await wait(450);                       // el sello salta
        env.classList.add('flap-open');
        await wait(850);                       // solapa abierta
        env.classList.add('letter-up');
        await wait(1100);                      // la carta sale del sobre
        env.classList.add('letter-free');
        intro.classList.add('carta');
        centerLetter();
        await wait(1200);                      // la carta llega al centro
        intro.classList.add('writing');
        await wait(300);
        for (const span of lines) { await write(span); await wait(110); }
        intro.classList.add('written');
        writingDone = true;
        await wait(5200);
        finish();                              // si no toca el botón, entra solo
    };

    lines.forEach(sp => { sp.style.clipPath = 'inset(-20% 100% -30% 0)'; });
    intro.addEventListener('click', (e) => {
        if (e.target === entrar || writingDone) { finish(); return; }
        start();
    });
    intro.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); writingDone ? finish() : start(); }
    });
    addEventListener('resize', () => { if (env.classList.contains('letter-free') && !finished) centerLetter(); });

    // si el teléfono no dejó sonar la música, el próximo toque la arranca
    const retry = () => {
        if (!audio || !audio.paused || userPausedMusic) {
            ['click', 'touchend'].forEach(ev => document.removeEventListener(ev, retry, true));
            return;
        }
        audio.play().catch(() => {});
    };
    ['click', 'touchend'].forEach(ev => document.addEventListener(ev, retry, true));
}

function subirMusica(audio) {
    if (!audio || userPausedMusic) return;
    if (audio.paused) audio.play().catch(() => {});
    let v = audio.volume;
    const fade = setInterval(() => {
        v = Math.min(1, v + 0.05);
        try { audio.volume = v; } catch (e) {}
        if (v >= 1) clearInterval(fade);
    }, 80);
}

// ---------- Música ----------
function toggleMusic() {
    const audio = document.getElementById('bgMusic');
    if (audio.paused) { userPausedMusic = false; audio.play().catch(() => {}); }
    else { userPausedMusic = true; audio.pause(); }
}

function updateMusicIcon() {
    const icon = document.getElementById('volumeIcon');
    if (!icon) return;
    const c = '#B80C55';
    icon.innerHTML = isPlaying
        ? `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="${c}"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.08" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`
        : `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="${c}"/><line x1="16" y1="9" x2="22" y2="15" stroke="${c}" stroke-width="2" stroke-linecap="round"/><line x1="22" y1="9" x2="16" y2="15" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`;
}

// ---------- Cuenta regresiva ----------
function initializeCountdown() {
    const target = new Date(CONFIG.fechaEvento).getTime();
    const ids = ['days', 'hours', 'minutes', 'seconds'];
    function tick() {
        const d = Math.max(0, target - Date.now());
        const vals = [
            Math.floor(d / 86400000),
            Math.floor(d % 86400000 / 3600000),
            Math.floor(d % 3600000 / 60000),
            Math.floor(d % 60000 / 1000)
        ];
        ids.forEach((id, i) => { document.getElementById(id).textContent = String(vals[i]).padStart(2, '0'); });
    }
    tick();
    setInterval(tick, 1000);
}

// ---------- Destellos ----------
function addGlitter() {
    document.querySelectorAll('[data-glitter]').forEach(sec => {
        const count = parseInt(sec.getAttribute('data-glitter'), 10) || 40;
        const layer = document.createElement('div');
        layer.className = 'glit';
        layer.setAttribute('aria-hidden', 'true');
        const r = (a, b) => Math.random() * (b - a) + a;
        let html = '';
        for (let i = 0; i < count; i++) {
            const s = [1.5, 2, 2, 2.5, 3][Math.floor(Math.random() * 5)];
            html += `<i class="g" style="left:${r(1, 99).toFixed(1)}%;top:${r(1, 99).toFixed(1)}%;width:${s}px;height:${s}px;--o:${r(.45, .95).toFixed(2)};--d:${r(2, 4.5).toFixed(1)}s;--dl:-${r(0, 4).toFixed(1)}s"></i>`;
        }
        for (let i = 0; i < Math.round(count / 9); i++) {
            const s = Math.round(r(10, 18));
            html += `<b class="st" style="left:${r(3, 95).toFixed(1)}%;top:${r(3, 95).toFixed(1)}%;width:${s}px;height:${s}px;--d:${r(3, 6).toFixed(1)}s;--dl:-${r(0, 5).toFixed(1)}s"></b>`;
        }
        layer.innerHTML = html;
        sec.insertBefore(layer, sec.firstChild);
    });
}

// ---------- Reflejos de bola disco que recorren la sección ----------
function addDiscoLights() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.querySelectorAll('[data-disco]').forEach(sec => {
        const n = parseInt(sec.getAttribute('data-disco'), 10) || 10;
        const layer = document.createElement('div');
        layer.className = 'disco-luz';
        layer.setAttribute('aria-hidden', 'true');
        const r = (a, b) => Math.random() * (b - a) + a;
        let html = '';
        for (let i = 0; i < n; i++) {
            html += `<i style="left:${r(-5, 90).toFixed(1)}%;top:${r(0, 95).toFixed(1)}%;--s:${r(10, 26).toFixed(0)}px;--x:${r(40, 120).toFixed(0)}px;--y:${r(-60, 60).toFixed(0)}px;--d:${r(7, 13).toFixed(1)}s;--dl:-${r(0, 12).toFixed(1)}s"></i>`;
        }
        layer.innerHTML = html;
        sec.insertBefore(layer, sec.firstChild);
    });
}

// ---------- Pétalos cayendo en la portada ----------
function addPetals() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const hero = document.querySelector('.hero');
    if (!hero) return;
    const layer = document.createElement('div');
    layer.className = 'petalos';
    layer.setAttribute('aria-hidden', 'true');
    const r = (a, b) => Math.random() * (b - a) + a;
    let html = '';
    for (let i = 0; i < 12; i++) {
        html += `<i style="left:${r(4, 94).toFixed(1)}%;--s:${r(9, 15).toFixed(0)}px;--d:${r(10, 17).toFixed(1)}s;--dl:-${r(0, 16).toFixed(1)}s"></i>`;
    }
    layer.innerHTML = html;
    hero.appendChild(layer);
}

// ---------- Aparición al hacer scroll + efectos al deslizar ----------
function setupScrollReveal() {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tl = document.getElementById('timeline');
    const arco = document.getElementById('lugarImg');
    const barra = document.getElementById('scrollBar');

    document.querySelectorAll('main > section, main > footer').forEach(sec => {
        sec.querySelectorAll('.reveal').forEach((el, i) => el.style.setProperty('--reveal-delay', `${Math.min(i, 6) * 0.1}s`));
    });

    let pendientes = Array.from(document.querySelectorAll('.reveal'));
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entradas) => {
            entradas.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } });
        }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
        pendientes.forEach(el => io.observe(el));
        pendientes = [];
    }

    function revisar() {
        const vh = window.innerHeight || document.documentElement.clientHeight;
        if (pendientes.length) {
            pendientes = pendientes.filter(el => {
                if (el.getBoundingClientRect().top < vh * 0.88) { el.classList.add('is-visible'); return false; }
                return true;
            });
        }
        const y = window.scrollY || window.pageYOffset;
        const total = document.documentElement.scrollHeight - vh;
        if (barra) barra.style.transform = `scaleX(${total > 0 ? Math.min(1, y / total).toFixed(4) : 0})`;
        if (reduce) return;
        if (tl) {
            const r = tl.getBoundingClientRect();
            const p = Math.min(1, Math.max(0, (vh * 0.75 - r.top) / r.height));
            tl.style.setProperty('--p', p.toFixed(3));
        }
        if (arco) {
            const r = arco.getBoundingClientRect();
            const c = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / vh));
            arco.style.transform = `scale(${(1.04 - Math.abs(c) * 0.08).toFixed(3)})`;
        }
    }
    let pedido = false;
    const alDeslizar = () => { if (!pedido) { pedido = true; requestAnimationFrame(() => { pedido = false; revisar(); }); } };
    window.addEventListener('scroll', alDeslizar, { passive: true });
    window.addEventListener('resize', alDeslizar);
    revisar();
}

// ---------- Botones ----------
function setupLinks() {
    const urls = {
        mapa: CONFIG.mapa,
        encuentro: CONFIG.encuentro,
        calendario: calendarUrl(),
        whatsapp: whatsappUrl()
    };
    document.querySelectorAll('[data-link]').forEach(a => { a.href = urls[a.dataset.link] || '#'; });
}
function calendarUrl() {
    const f = s => new Date(s).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE' +
        '&text=' + encodeURIComponent(CONFIG.titulo) +
        '&dates=' + f(CONFIG.fechaEvento) + '/' + f(CONFIG.fechaFin) +
        '&location=' + encodeURIComponent(CONFIG.lugarNombre + ', ' + CONFIG.lugarZona);
}
function whatsappUrl() {
    const num = String(CONFIG.whatsapp).replace(/\D/g, '');
    let msg = '¡Hola! Confirmo mi asistencia a la Funky Garden Party de Lia Valentina 🪩🌺';
    if (guest.name) msg += `\nInvitado: ${guest.name}`;
    msg += `\nPersonas: ${guest.seats}`;
    return 'https://wa.me/' + num + '?text=' + encodeURIComponent(msg);
}

function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(e, id) { document.getElementById(id).classList.remove('open'); }

function copiarCuenta() {
    const txt = CONFIG.banco.cuenta.replace(/[^\d-]/g, '') || CONFIG.banco.cuenta;
    const ok = () => showToast('Número de cuenta copiado');
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(txt).then(ok).catch(() => copiaVieja(txt, ok));
    } else copiaVieja(txt, ok);
}
function copiaVieja(txt, ok) {
    const t = document.createElement('textarea');
    t.value = txt; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select();
    try { document.execCommand('copy'); ok(); } catch (e) { showToast(txt); }
    t.remove();
}

function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => t.classList.remove('show'), 2500);
}
