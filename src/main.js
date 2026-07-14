
import { getDrivers, getTeams, getCalendar, getStandings, getLegends, getTracks, getNextRace } from './js/api.js';

// --- Навігація ---
const routes = [
  { id: 'home', label: 'Головна' },
  { id: 'drivers', label: 'Пілоти' },
  { id: 'teams', label: 'Команди' },
  { id: 'tracks', label: 'Треки' },
  { id: 'calendar', label: 'Календар' },
  { id: 'standings', label: 'Заліки' },
  { id: 'legends', label: 'Легенди' },
];

let currentRoute = 'home';
let countdownInterval = null;
let allDrivers = [];
let allTeams = [];
let allLegends = [];
let allRaces = [];
let allTracks = [];

// --- Ініціалізація ---
async function init() {
  renderNavbar();
  renderFooter();
  setupScrollListener();
  setupMobileMenu();
  setupModal();
  window.addEventListener('hashchange', handleRoute);
  handleRoute();
}

// --- Навігація: рендер ---
function renderNavbar() {
  const navbar = document.getElementById('navbar');
  navbar.innerHTML = `
    <div class="navbar-inner">
      <div class="navbar-logo" data-route="home">
        <div class="logo-mark">F1</div>
        <div class="logo-text">F1 <span>World</span></div>
      </div>
      <nav class="navbar-links">
        ${routes.map(r => `<a class="navbar-link" data-route="${r.id}">${r.label}</a>`).join('')}
      </nav>
      <button class="navbar-toggle" id="navToggle" aria-label="Меню">
        <span></span><span></span><span></span>
      </button>
    </div>
    <div class="mobile-menu" id="mobileMenu">
      ${routes.map(r => `<a class="mobile-menu-link" data-route="${r.id}">${r.label}</a>`).join('')}
    </div>
  `;
  navbar.querySelectorAll('[data-route]').forEach(el => {
    el.addEventListener('click', (e) => { e.preventDefault(); navigateTo(el.dataset.route); });
  });
}

function renderFooter() {
  const footer = document.getElementById('footer');
  footer.innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div>
          <div class="footer-brand">F1 <span>World</span></div>
          <p class="footer-desc">
            Ваш провідник у світ Формули 1. Новини, статистика, пілоти, команди,
            календар гонок, траси та історія легенд автоспорту — все в одному місці.
            Дані базуються на офіційній інформації з formula1.com.
          </p>
        </div>
        <div class="footer-col">
          <h4>Навігація</h4>
          ${routes.map(r => `<a data-route="${r.id}">${r.label}</a>`).join('')}
        </div>
        <div class="footer-col">
          <h4>Розділи</h4>
          <a>Регламент 2026</a>
          <a>Історія Ф1</a>
          <a>Статистика</a>
          <a>Галерея</a>
        </div>
      </div>
      <div class="footer-bottom">
        <p>&copy; ${new Date().getFullYear()} F1 World. Усі права захищені.</p>
        <p>Дані: formula1.com · Сезон 2026</p>
      </div>
    </div>
  `;
  footer.querySelectorAll('[data-route]').forEach(el => {
    el.addEventListener('click', (e) => { e.preventDefault(); navigateTo(el.dataset.route); });
  });
}

function navigateTo(routeId) { window.location.hash = routeId; }

function handleRoute() {
  const hash = window.location.hash.replace('#', '') || 'home';
  currentRoute = routes.some(r => r.id === hash) ? hash : 'home';
  updateActiveLinks();
  closeMobileMenu();
  closeModal();
  const main = document.getElementById('main');
  main.classList.add('animate-fade-in');
  setTimeout(() => main.classList.remove('animate-fade-in'), 700);
  switch (currentRoute) {
    case 'home': renderHome(); break;
    case 'drivers': renderDrivers(); break;
    case 'teams': renderTeams(); break;
    case 'tracks': renderTracks(); break;
    case 'calendar': renderCalendar(); break;
    case 'standings': renderStandings(); break;
    case 'legends': renderLegends(); break;
    default: renderHome();
  }
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function updateActiveLinks() {
  document.querySelectorAll('[data-route]').forEach(el => {
    el.classList.toggle('active', el.dataset.route === currentRoute);
  });
}

function setupMobileMenu() {
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('mobileMenu');
  toggle.addEventListener('click', () => { toggle.classList.toggle('open'); menu.classList.toggle('open'); });
}
function closeMobileMenu() {
  document.getElementById('navToggle')?.classList.remove('open');
  document.getElementById('mobileMenu')?.classList.remove('open');
}

function setupScrollListener() {
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => { navbar.classList.toggle('scrolled', window.scrollY > 20); }, { passive: true });
}

function attachRouteLinks(container) {
  container.querySelectorAll('[data-route]').forEach(el => {
    el.addEventListener('click', (e) => { e.preventDefault(); navigateTo(el.dataset.route); });
  });
}

function escapeHTML(str) { const d = document.createElement('div'); d.textContent = str; return d.innerHTML; }

function attachAllImgErrors(root) {
  root.querySelectorAll('img').forEach(img => {
    if (!img.dataset.fallbackBound) {
      img.dataset.fallbackBound = '1';
      img.addEventListener('error', function handler() {
        if (img.dataset.fallbackApplied) return;
        img.dataset.fallbackApplied = '1';
        const parent = img.parentElement;
        if (!parent) return;
        const alt = img.alt || '?';
        const initials = alt.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
        const fb = document.createElement('div');
        fb.className = 'img-fallback';
        fb.style.width = '100%'; fb.style.height = '100%'; fb.textContent = initials;
        parent.replaceChild(fb, img);
      });
    }
  });
}

// ============================================================
// Модальне вікно
// ============================================================
function setupModal() {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.id = 'modalOverlay';
  overlay.innerHTML = '<div class="modal" id="modalContent"></div>';
  document.body.appendChild(overlay);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
}

function openModal(html) {
  const overlay = document.getElementById('modalOverlay');
  document.getElementById('modalContent').innerHTML = html;
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
  attachAllImgErrors(document.getElementById('modalContent'));
  // Bind close button
  const closeBtn = document.getElementById('modalCloseBtn');
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  // Bind route links inside modal
  attachRouteLinks(document.getElementById('modalContent'));
  // Bind track link
  const trackLink = document.getElementById('modalTrackLink');
  if (trackLink) trackLink.addEventListener('click', () => { closeModal(); navigateTo('tracks'); });
}

function closeModal() {
  const overlay = document.getElementById('modalOverlay');
  if (overlay) overlay.classList.remove('open');
  document.body.style.overflow = '';
}

function modalCloseBtn() {
  return `<div class="modal-close" id="modalCloseBtn">&#215;</div>`;
}

// --- Прив'язка кліків до карток ---
function attachCardClicks(container) {
  container.querySelectorAll('[data-driver-id]').forEach(el => {
    el.addEventListener('click', () => {
      const id = parseInt(el.dataset.driverId);
      const driver = allDrivers.find(d => d.id === id);
      if (driver) openModal(driverModalHTML(driver));
    });
  });
  container.querySelectorAll('[data-team-id]').forEach(el => {
    el.addEventListener('click', () => {
      const id = parseInt(el.dataset.teamId);
      const team = allTeams.find(t => t.id === id);
      if (team) openModal(teamModalHTML(team));
    });
  });
  container.querySelectorAll('[data-legend-id]').forEach(el => {
    el.addEventListener('click', () => {
      const id = parseInt(el.dataset.legendId);
      const legend = allLegends.find(l => l.id === id);
      if (legend) openModal(legendModalHTML(legend));
    });
  });
  container.querySelectorAll('[data-race-round]').forEach(el => {
    el.addEventListener('click', () => {
      const round = parseInt(el.dataset.raceRound);
      const race = allRaces.find(r => r.round === round);
      if (race) openModal(raceModalHTML(race));
    });
  });
  container.querySelectorAll('[data-track-id]').forEach(el => {
    el.addEventListener('click', () => {
      const id = parseInt(el.dataset.trackId);
      const track = allTracks.find(t => t.id === id);
      if (track) openModal(trackModalHTML(track));
    });
  });
  container.querySelectorAll('[data-standings-name]').forEach(el => {
    el.addEventListener('click', () => {
      const name = el.dataset.standingsName;
      const type = el.dataset.standingsType;
      if (type === 'driver') {
        const driver = allDrivers.find(d => d.name === name);
        if (driver) openModal(driverModalHTML(driver));
      } else {
        const team = allTeams.find(t => t.name === name || t.shortName === name);
        if (team) openModal(teamModalHTML(team));
      }
    });
  });
}

// ============================================================
// Шаблони модальних вікон
// ============================================================
function factsListHTML(facts) {
  if (!facts || !facts.length) return '';
  return `
    <div class="modal-section">
      <div class="modal-section-title">Цікаві факти</div>
      <ul class="modal-facts">
        ${facts.map(f => `<li>${f}</li>`).join('')}
      </ul>
    </div>
  `;
}

function driverModalHTML(d) {
  return `
    ${modalCloseBtn()}
    <div class="modal-hero">
      <div class="modal-hero-bar" style="background:${d.teamColor}"></div>
      <div class="modal-hero-number">#${d.number}</div>
      <img src="${d.img}" alt="${d.name}" />
    </div>
    <div class="modal-body">
      <div class="modal-title">${d.flag} ${d.name}</div>
      <div class="modal-subtitle">${d.team} · ${d.country} · Код: ${d.code}</div>
      <div class="modal-stats">
        <div class="modal-stat"><div class="modal-stat-value">${d.points}</div><div class="modal-stat-label">Очки</div></div>
        <div class="modal-stat"><div class="modal-stat-value">${d.wins}</div><div class="modal-stat-label">Перемоги</div></div>
        <div class="modal-stat"><div class="modal-stat-value">${d.podiums}</div><div class="modal-stat-label">Подіуми</div></div>
        <div class="modal-stat"><div class="modal-stat-value">${d.poles}</div><div class="modal-stat-label">Поули</div></div>
      </div>
      <div class="modal-section">
        <div class="modal-section-title">Біографія</div>
        <p class="modal-bio">${d.bio}</p>
      </div>
      <div class="modal-section">
        <div class="modal-section-title">Деталі</div>
        <div class="modal-info-grid">
          <div class="modal-info-item"><span class="modal-info-label">Номер</span><span class="modal-info-value">#${d.number}</span></div>
          <div class="modal-info-item"><span class="modal-info-label">Код</span><span class="modal-info-value">${d.code}</span></div>
          <div class="modal-info-item"><span class="modal-info-label">Країна</span><span class="modal-info-value">${d.flag} ${d.country}</span></div>
          <div class="modal-info-item"><span class="modal-info-label">Команда</span><span class="modal-info-value">${d.team}</span></div>
        </div>
      </div>
      ${factsListHTML(d.facts)}
    </div>
  `;
}

function teamModalHTML(t) {
  return `
    ${modalCloseBtn()}
    <div class="modal-hero" style="height:220px">
      <div class="modal-hero-bar" style="background:${t.color}"></div>
      <div class="modal-car-display" style="height:100%;width:100%">
        <img src="${t.car}" alt="${t.name} болід 2026" />
      </div>
    </div>
    <div class="modal-body">
      <div class="modal-title">${t.name}</div>
      <div class="modal-subtitle">${t.base} · ${t.engine}</div>
      <div class="modal-stats">
        <div class="modal-stat"><div class="modal-stat-value">${t.championships}</div><div class="modal-stat-label">Титули</div></div>
        <div class="modal-stat"><div class="modal-stat-value">${t.wins}</div><div class="modal-stat-label">Перемоги</div></div>
        <div class="modal-stat"><div class="modal-stat-value">${t.founded}</div><div class="modal-stat-label">Заснована</div></div>
        <div class="modal-stat"><div class="modal-stat-value">${t.drivers.length}</div><div class="modal-stat-label">Пілоти</div></div>
      </div>
      <div class="modal-section">
        <div class="modal-section-title">Про команду</div>
        <p class="modal-bio">${t.bio}</p>
      </div>
      <div class="modal-section">
        <div class="modal-section-title">Пілоти команди</div>
        <div class="modal-driver-pair">
          ${t.drivers.map(name => {
            const drv = allDrivers.find(d => d.name === name);
            return `<div class="modal-driver-chip">${drv ? drv.flag : ''} ${name}</div>`;
          }).join('')}
        </div>
      </div>
      <div class="modal-section">
        <div class="modal-section-title">Деталі команди</div>
        <div class="modal-info-grid">
          <div class="modal-info-item"><span class="modal-info-label">Двигун</span><span class="modal-info-value">${t.engine}</span></div>
          <div class="modal-info-item"><span class="modal-info-label">База</span><span class="modal-info-value">${t.base}</span></div>
          <div class="modal-info-item"><span class="modal-info-label">Керівник</span><span class="modal-info-value">${t.principal}</span></div>
          <div class="modal-info-item"><span class="modal-info-label">Заснована</span><span class="modal-info-value">${t.founded}</span></div>
        </div>
      </div>
      ${factsListHTML(t.facts)}
    </div>
  `;
}

function legendModalHTML(l) {
  return `
    ${modalCloseBtn()}
    <div class="modal-hero">
      <div class="modal-hero-bar" style="background:var(--red)"></div>
      <img src="${l.photo}" alt="${l.name}" style="object-position:center 30%" />
    </div>
    <div class="modal-body">
      <div class="modal-title">${l.flag} ${l.name}</div>
      <div class="modal-subtitle">${l.years} · ${l.country}</div>
      <div class="modal-stats">
        <div class="modal-stat"><div class="modal-stat-value">${l.championships}</div><div class="modal-stat-label">Титули</div></div>
        <div class="modal-stat"><div class="modal-stat-value">${l.wins}</div><div class="modal-stat-label">Перемоги</div></div>
        <div class="modal-stat"><div class="modal-stat-value">${l.poles}</div><div class="modal-stat-label">Поули</div></div>
        <div class="modal-stat"><div class="modal-stat-value">${l.podiums}</div><div class="modal-stat-label">Подіуми</div></div>
      </div>
      <div class="modal-section">
        <div class="modal-section-title">Біографія</div>
        <p class="modal-bio">${l.bio}</p>
      </div>
      ${factsListHTML(l.facts)}
      <div class="modal-section">
        <div class="modal-section-title">Цитата</div>
        <blockquote class="modal-quote">&laquo;${l.quote}&raquo;</blockquote>
      </div>
    </div>
  `;
}

function raceModalHTML(r) {
  const raceDate = new Date(r.date);
  const now = Date.now();
  const isPast = raceDate.getTime() < now;
  const nextRace = allRaces.find(rc => new Date(rc.date).getTime() > now);
  const isNext = nextRace && r.round === nextRace.round;
  const monthsFull = ['січня','лютого','березня','квітня','травня','червня','липня','серпня','вересня','жовтня','листопада','грудня'];
  const dateStr = `${raceDate.getDate()} ${monthsFull[raceDate.getMonth()]} ${raceDate.getFullYear()}`;
  const timeStr = `${String(raceDate.getHours()).padStart(2,'0')}:${String(raceDate.getMinutes()).padStart(2,'0')}`;
  const track = allTracks.find(t => t.slug === r.circuitSlug);

  let badge = '';
  if (isPast) badge = '<span class="modal-badge past">Завершено</span>';
  else if (isNext) badge = '<span class="modal-badge next">Наступна гонка</span>';
  else badge = '<span class="modal-badge upcoming">Майбутня гонка</span>';

  return `
    ${modalCloseBtn()}
    <div class="modal-body" style="padding-top:2.5rem">
      ${badge}
      <div class="modal-title">${r.flag} ${r.name}</div>
      <div class="modal-subtitle">${r.circuit} · ${r.city}, ${r.country}</div>

      ${track ? `
        <div class="modal-section">
          <div class="modal-section-title">Схема траси</div>
          <div class="modal-track-layout">
            <img src="${track.trackImg}" alt="Схема траси ${r.circuit}" />
          </div>
          <button class="btn btn-primary modal-track-btn" id="modalTrackLink" style="margin-top:1rem;width:100%">
            Перейти до розділу треки
          </button>
        </div>
      ` : ''}

      <div class="modal-section">
        <div class="modal-section-title">Деталі гонки</div>
        <div class="modal-info-grid">
          <div class="modal-info-item"><span class="modal-info-label">Раунд</span><span class="modal-info-value">${r.round}</span></div>
          <div class="modal-info-item"><span class="modal-info-label">Дата</span><span class="modal-info-value">${dateStr}</span></div>
          <div class="modal-info-item"><span class="modal-info-label">Час</span><span class="modal-info-value">${timeStr}</span></div>
          <div class="modal-info-item"><span class="modal-info-label">Траса</span><span class="modal-info-value">${r.circuit}</span></div>
          ${r.laps > 0 ? `
            <div class="modal-info-item"><span class="modal-info-label">Кіл</span><span class="modal-info-value">${r.laps}</span></div>
            <div class="modal-info-item"><span class="modal-info-label">Довжина</span><span class="modal-info-value">${r.length} км</span></div>
          ` : ''}
        </div>
      </div>

      ${r.winner ? `
        <div class="modal-section">
          <div class="modal-section-title">Результат</div>
          <div class="modal-winner">
            <span class="trophy">&#127942;</span>
            <span>Переможець: <strong>${r.winner}</strong></span>
          </div>
        </div>
      ` : ''}

      ${track ? factsListHTML(track.facts) : ''}
    </div>
  `;
}

function trackModalHTML(t) {
  return `
    ${modalCloseBtn()}
    <div class="modal-body" style="padding-top:2.5rem">
      <div class="modal-title">${t.flag} ${t.name}</div>
      <div class="modal-subtitle">${t.city}, ${t.country}</div>

      <div class="modal-section">
        <div class="modal-section-title">Схема траси</div>
        <div class="modal-track-layout">
          <img src="${t.trackImg}" alt="Схема траси ${t.name}" />
        </div>
      </div>

      <div class="modal-stats">
        <div class="modal-stat"><div class="modal-stat-value">${t.length}</div><div class="modal-stat-label">Довжина (км)</div></div>
        <div class="modal-stat"><div class="modal-stat-value">${t.laps || '—'}</div><div class="modal-stat-label">Кіл</div></div>
        <div class="modal-stat"><div class="modal-stat-value">${t.corners}</div><div class="modal-stat-label">Поворотів</div></div>
        <div class="modal-stat"><div class="modal-stat-value">${t.firstGP}</div><div class="modal-stat-label">Перший ГП</div></div>
      </div>

      <div class="modal-section">
        <div class="modal-section-title">Опис траси</div>
        <p class="modal-bio">${t.description}</p>
      </div>

      ${factsListHTML(t.facts)}
    </div>
  `;
}

// ============================================================
// Сторінка: Головна
// ============================================================
async function renderHome() {
  const main = document.getElementById('main');
  const nextRace = await getNextRace();
  allDrivers = await getDrivers();
  allTeams = await getTeams();
  const topDrivers = [...allDrivers].sort((a, b) => b.points - a.points).slice(0, 4);
  const topTeams = [...allTeams].sort((a, b) => b.wins - a.wins).slice(0, 3);

  main.innerHTML = `
    <section class="hero">
      <div class="hero-bg">
        <img src="https://images.pexels.com/photos/1635567/pexels-photo-1635567.jpeg?auto=compress&cs=tinysrgb&w=1920" alt="Formula 1" />
      </div>
      <div class="hero-overlay"></div>
      <div class="hero-glow"></div>
      <div class="container hero-content">
        <div class="animate-fade-up">
          <div class="hero-badge"><span class="dot"></span>Сезон 2026 · Нова ера Формули 1</div>
          <h1 class="hero-title">Світ <span class="text-gradient-red">Формули 1</span></h1>
          <p class="hero-subtitle">Нові технічні регламенти, нові двигуни, нові команди. Зануртеся у найпрем'єрніший автоспорт світу — пілоти, команди, траси, календар гонок, заліки та історія легенд.</p>
          <div class="hero-actions">
            <button class="btn btn-primary" data-route="drivers">Переглянути пілотів</button>
            <button class="btn btn-ghost" data-route="tracks">Треки сезону</button>
          </div>
        </div>
        <div class="countdown animate-fade-up delay-3" id="countdown">
          <div class="countdown-label">Наступна гонка</div>
          <div class="countdown-race-name">${nextRace.flag} ${nextRace.name} · ${nextRace.circuit}</div>
          <div class="countdown-timer" id="countdownTimer">
            <div class="countdown-unit"><div class="countdown-num" id="cd-days">--</div><div class="countdown-unit-label">Днів</div></div>
            <div class="countdown-unit"><div class="countdown-num" id="cd-hours">--</div><div class="countdown-unit-label">Годин</div></div>
            <div class="countdown-unit"><div class="countdown-num" id="cd-minutes">--</div><div class="countdown-unit-label">Хвилин</div></div>
            <div class="countdown-unit"><div class="countdown-num" id="cd-seconds">--</div><div class="countdown-unit-label">Секунд</div></div>
          </div>
        </div>
      </div>
      <div class="scroll-indicator"><span>Гортайте вниз</span><div class="line"></div></div>
    </section>

    <section class="section">
      <div class="container">
        <div class="stat-banner">
          <div class="stat-banner-item animate-fade-up delay-1"><div class="stat-banner-num">22</div><div class="stat-banner-label">Пілоти</div></div>
          <div class="stat-banner-item animate-fade-up delay-2"><div class="stat-banner-num">11</div><div class="stat-banner-label">Команди</div></div>
          <div class="stat-banner-item animate-fade-up delay-3"><div class="stat-banner-num">22</div><div class="stat-banner-label">Траси</div></div>
          <div class="stat-banner-item animate-fade-up delay-4"><div class="stat-banner-num">9</div><div class="stat-banner-label">Проведено</div></div>
        </div>
      </div>
    </section>

    <section class="section" style="padding-top:0">
      <div class="container">
        <div class="section-header">
          <span class="accent-label">Топ-пілоти</span>
          <h2 class="section-title">Лідери чемпіонату</h2>
          <p class="section-subtitle">Найсильніші пілоти сезону 2026 за кількістю набраних очок після 9 гонок. Натисніть на пілота для деталей.</p>
        </div>
        <div class="grid-cards">${topDrivers.map((d, i) => driverCardHTML(d, i)).join('')}</div>
      </div>
    </section>

    <div class="container"><div class="divider"></div></div>

    <section class="section">
      <div class="container">
        <div class="section-header">
          <span class="accent-label">Топ-команди</span>
          <h2 class="section-title">Найтитулованіші команди</h2>
          <p class="section-subtitle">Конструктори з найбільшою кількістю перемог за всю історію Формули 1. Натисніть на команду для деталей.</p>
        </div>
        <div class="grid-teams">${topTeams.map((t, i) => teamCardHTML(t, i)).join('')}</div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-header">
          <span class="accent-label">Швидкий доступ</span>
          <h2 class="section-title">Дослідіть більше</h2>
        </div>
        <div class="grid-cards">
          <div class="card card-hover quick-card animate-fade-up delay-1" data-route="tracks">
            <h3>Траси сезону</h3>
            <p>Усі 22 траси сезону 2026 зі схемами, описами та цікавими фактами.</p>
            <span class="arrow">&rarr;</span>
          </div>
          <div class="card card-hover quick-card animate-fade-up delay-2" data-route="calendar">
            <h3>Календар гонок</h3>
            <p>22 етапи сезону 2026. Дивіться розклад усіх Гран-прі та результати завершених гонок.</p>
            <span class="arrow">&rarr;</span>
          </div>
          <div class="card card-hover quick-card animate-fade-up delay-3" data-route="legends">
            <h3>Легенди Формули 1</h3>
            <p>Видатні пілоти, які змінили автоспорт назавжди. Фото з Hall of Fame.</p>
            <span class="arrow">&rarr;</span>
          </div>
        </div>
      </div>
    </section>
  `;
  attachRouteLinks(main);
  attachCardClicks(main);
  startCountdown(nextRace.date);
  attachAllImgErrors(main);
}

function startCountdown(targetDate) {
  if (countdownInterval) clearInterval(countdownInterval);
  const target = new Date(targetDate).getTime();
  function update() {
    const diff = target - Date.now();
    if (diff <= 0) { ['cd-days','cd-hours','cd-minutes','cd-seconds'].forEach(id => { const el = document.getElementById(id); if (el) el.textContent = '00'; }); clearInterval(countdownInterval); return; }
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = String(val).padStart(2, '0'); };
    set('cd-days', days); set('cd-hours', hours); set('cd-minutes', minutes); set('cd-seconds', seconds);
  }
  update();
  countdownInterval = setInterval(update, 1000);
}

// ============================================================
// Сторінка: Пілоти
// ============================================================
async function renderDrivers() {
  const main = document.getElementById('main');
  allDrivers = await getDrivers();
  main.innerHTML = `
    <div class="page"><div class="container">
      <div class="page-header">
        <span class="accent-label">Сезон 2026</span>
        <h1 class="section-title">Пілоти</h1>
        <p class="section-subtitle">Усі ${allDrivers.length} пілотів Формули 1 сезону 2026. Натисніть на пілота для детальної інформації — біографія, статистика, цікаві факти.</p>
      </div>
      <div class="search-bar">
        <svg class="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path></svg>
        <input type="text" class="input" id="driverSearch" placeholder="Пошук за ім'ям, командою або країною..." />
      </div>
      <div class="search-results-count" id="resultsCount">Показано ${allDrivers.length} пілотів</div>
      <div class="grid-cards" id="driversGrid">${allDrivers.map((d, i) => driverCardHTML(d, i)).join('')}</div>
    </div></div>
  `;
  document.getElementById('driverSearch').addEventListener('input', (e) => filterDrivers(e.target.value));
  attachCardClicks(main);
  attachAllImgErrors(main);
}

function filterDrivers(query) {
  const q = query.toLowerCase().trim();
  const filtered = q ? allDrivers.filter(d => d.name.toLowerCase().includes(q) || d.team.toLowerCase().includes(q) || d.country.toLowerCase().includes(q)) : allDrivers;
  const grid = document.getElementById('driversGrid');
  const count = document.getElementById('resultsCount');
  if (filtered.length === 0) {
    grid.innerHTML = `<div class="no-results" style="grid-column:1/-1"><div class="icon">&#128269;</div><p>Пілотів не знайдено за запитом «${escapeHTML(query)}»</p></div>`;
    count.textContent = 'Нічого не знайдено';
  } else {
    grid.innerHTML = filtered.map((d, i) => driverCardHTML(d, i)).join('');
    count.textContent = `Показано ${filtered.length} з ${allDrivers.length} пілотів`;
    attachCardClicks(grid);
    attachAllImgErrors(grid);
  }
}

function driverCardHTML(d, index) {
  const delay = (index % 8) + 1;
  return `
    <div class="card card-hover driver-card animate-fade-up delay-${delay}" data-driver-id="${d.id}">
      <div class="driver-card-img">
        <div class="driver-card-team-bar" style="background:${d.teamColor}"></div>
        <div class="driver-card-number">${d.number}</div>
        <img src="${d.img}" alt="${d.name}" loading="lazy" />
      </div>
      <div class="driver-card-body">
        <div class="driver-card-header">
          <div><div class="driver-card-name">${d.name}</div><div class="driver-card-team">${d.team}</div></div>
          <div class="driver-card-flag">${d.flag}</div>
        </div>
        <div class="driver-card-stats">
          <div class="driver-stat"><div class="driver-stat-value">${d.points}</div><div class="driver-stat-label">Очки</div></div>
          <div class="driver-stat"><div class="driver-stat-value">${d.wins}</div><div class="driver-stat-label">Перемоги</div></div>
          <div class="driver-stat"><div class="driver-stat-value">${d.podiums}</div><div class="driver-stat-label">Подіуми</div></div>
          <div class="driver-stat"><div class="driver-stat-value">${d.poles}</div><div class="driver-stat-label">Поули</div></div>
        </div>
        <p class="driver-card-bio">${d.bio}</p>
      </div>
    </div>
  `;
}

// ============================================================
// Сторінка: Команди
// ============================================================
async function renderTeams() {
  const main = document.getElementById('main');
  allTeams = await getTeams();
  main.innerHTML = `
    <div class="page"><div class="container">
      <div class="page-header">
        <span class="accent-label">Сезон 2026</span>
        <h1 class="section-title">Команди</h1>
        <p class="section-subtitle">Усі ${allTeams.length} конструктори Формули 1 сезону 2026, включно з новими командами Audi та Cadillac. Натисніть на команду для детальної інформації.</p>
      </div>
      <div class="grid-teams">${allTeams.map((t, i) => teamCardHTML(t, i)).join('')}</div>
    </div></div>
  `;
  attachCardClicks(main);
  attachAllImgErrors(main);
}

function teamCardHTML(t, index) {
  const delay = (index % 6) + 1;
  return `
    <div class="card card-hover team-card animate-fade-up delay-${delay}" data-team-id="${t.id}">
      <div class="team-card-color-bar" style="background:${t.color}"></div>
      <div class="team-card-car"><img src="${t.car}" alt="${t.name} болід 2026" loading="lazy" /></div>
      <div class="team-card-body">
        <div class="team-card-header">
          <div class="team-card-logo"><img src="${t.logo}" alt="${t.name}" loading="lazy" /></div>
          <div><div class="team-card-name">${t.name}</div><div class="team-card-base">${t.base}</div></div>
        </div>
        <div class="team-card-info">
          <div class="team-info-item"><div class="team-info-label">Двигун</div><div class="team-info-value">${t.engine}</div></div>
          <div class="team-info-item"><div class="team-info-label">Заснована</div><div class="team-info-value">${t.founded}</div></div>
          <div class="team-info-item"><div class="team-info-label">Титули</div><div class="team-info-value">${t.championships}</div></div>
          <div class="team-info-item"><div class="team-info-label">Перемоги</div><div class="team-info-value">${t.wins}</div></div>
        </div>
        <div class="team-card-drivers"><strong>Пілоти</strong>${t.drivers.join(' · ')}</div>
      </div>
    </div>
  `;
}

// ============================================================
// Сторінка: Треки
// ============================================================
async function renderTracks() {
  const main = document.getElementById('main');
  allTracks = await getTracks();
  main.innerHTML = `
    <div class="page"><div class="container">
      <div class="page-header">
        <span class="accent-label">Сезон 2026</span>
        <h1 class="section-title">Траси</h1>
        <p class="section-subtitle">Усі ${allTracks.length} трас сезону 2026 зі схемами, описами та цікавими фактами. Натисніть на трасу для детальної інформації.</p>
      </div>
      <div class="grid-tracks">
        ${allTracks.map((t, i) => trackCardHTML(t, i)).join('')}
      </div>
    </div></div>
  `;
  attachCardClicks(main);
  attachAllImgErrors(main);
}

function trackCardHTML(t, index) {
  const delay = (index % 8) + 1;
  return `
    <div class="card card-hover track-card animate-fade-up delay-${delay}" data-track-id="${t.id}">
      <div class="track-card-layout">
        <img src="${t.trackImg}" alt="Схема траси ${t.name}" loading="lazy" />
      </div>
      <div class="track-card-body">
        <div class="track-card-header">
          <div><div class="track-card-name">${t.flag} ${t.name}</div><div class="track-card-location">${t.city}, ${t.country}</div></div>
        </div>
        <div class="track-card-stats">
          <div class="track-stat"><span class="track-stat-val">${t.length}</span><span class="track-stat-lbl">км</span></div>
          <div class="track-stat"><span class="track-stat-val">${t.corners}</span><span class="track-stat-lbl">повор.</span></div>
          <div class="track-stat"><span class="track-stat-val">${t.laps || '—'}</span><span class="track-stat-lbl">кіл</span></div>
          <div class="track-stat"><span class="track-stat-val">${t.firstGP}</span><span class="track-stat-lbl">1-й ГП</span></div>
        </div>
        <p class="track-card-desc">${t.description}</p>
      </div>
    </div>
  `;
}

// ============================================================
// Сторінка: Календар
// ============================================================
async function renderCalendar() {
  const main = document.getElementById('main');
  allRaces = await getCalendar();
  allTracks = await getTracks();
  const now = Date.now();
  const nextRace = allRaces.find(r => new Date(r.date).getTime() > now);
  const months = ['СІЧ','ЛЮТ','БЕР','КВІ','ТРА','ЧЕР','ЛИП','СЕР','ВЕР','ЖОВ','ЛИС','ГРУ'];

  main.innerHTML = `
    <div class="page"><div class="container">
      <div class="page-header">
        <span class="accent-label">Сезон 2026</span>
        <h1 class="section-title">Календар гонок</h1>
        <p class="section-subtitle">Розклад усіх ${allRaces.length} Гран-прі сезону 2026. Натисніть на гонку для детальної інформації — схема траси, деталі, результати.</p>
      </div>
      <div class="calendar-list">
        ${allRaces.map(r => {
          const raceDate = new Date(r.date);
          const isPast = raceDate.getTime() < now;
          const isNext = nextRace && r.round === nextRace.round;
          const monthIdx = raceDate.getMonth();
          return `
            <div class="calendar-item ${isPast ? 'past' : ''} ${isNext ? 'next' : ''} animate-fade-up delay-${(r.round % 6) + 1}" data-race-round="${r.round}">
              <div class="calendar-round">${r.round}</div>
              <div class="calendar-info">
                <div class="calendar-name">${r.flag} ${r.name}${isNext ? '<span class="calendar-next-badge">Наступна</span>' : ''}</div>
                <div class="calendar-circuit">${r.circuit} · ${r.city}, ${r.country}</div>
                <div class="calendar-meta">${r.laps > 0 ? `<span>${r.laps} кіл</span><span>·</span><span>${r.length} км</span>` : '<span>Деталі уточнюються</span>'}</div>
                ${r.winner ? `<div class="calendar-winner">&#127942; Переможець: ${r.winner}</div>` : ''}
              </div>
              <div class="calendar-date">
                <div class="month">${months[monthIdx]}</div>
                <div class="day">${raceDate.getDate()}</div>
                <div class="year">${raceDate.getFullYear()}</div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div></div>
  `;
  attachCardClicks(main);
}

// ============================================================
// Сторінка: Заліки
// ============================================================
async function renderStandings() {
  const main = document.getElementById('main');
  allDrivers = await getDrivers();
  allTeams = await getTeams();
  const standings = await getStandings();
  main.innerHTML = `
    <div class="page"><div class="container">
      <div class="page-header">
        <span class="accent-label">Сезон 2026 · Після 9 гонок</span>
        <h1 class="section-title">Заліки чемпіонату</h1>
        <p class="section-subtitle">Актуальні заліки пілотів та конструкторів сезону 2026. Натисніть на рядок для детальної інформації.</p>
      </div>
      <div class="standings-tabs">
        <button class="standings-tab active" data-tab="drivers">Пілоти</button>
        <button class="standings-tab" data-tab="constructors">Конструктори</button>
      </div>
      <div id="tabContent">${standingsTableHTML(standings.drivers, 'drivers')}</div>
    </div></div>
  `;
  main.querySelectorAll('.standings-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      main.querySelectorAll('.standings-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const type = tab.dataset.tab;
      const content = type === 'drivers' ? standingsTableHTML(standings.drivers, 'drivers') : standingsTableHTML(standings.constructors, 'constructors');
      document.getElementById('tabContent').innerHTML = content;
      attachCardClicks(document.getElementById('tabContent'));
    });
  });
  attachCardClicks(main);
}

function standingsTableHTML(data, type) {
  const isConstructors = type === 'constructors';
  const standingsType = isConstructors ? 'constructor' : 'driver';
  return `
    <div class="table-wrap">
      <table class="standings-table">
        <thead>
          <tr>
            <th style="text-align:center">Поз.</th>
            <th>${isConstructors ? 'Команда' : 'Пілот'}</th>
            ${isConstructors ? '' : '<th>Команда</th>'}
            <th style="text-align:center">Зміна</th>
            <th style="text-align:right">Очки</th>
          </tr>
        </thead>
        <tbody>
          ${data.map(row => {
            const changeIcon = row.change > 0 ? '&#9650;' : row.change < 0 ? '&#9660;' : '&#8211;';
            const changeClass = row.change > 0 ? 'up' : row.change < 0 ? 'down' : 'same';
            return `
              <tr data-standings-name="${escapeHTML(row.name)}" data-standings-type="${standingsType}">
                <td class="standings-pos ${row.position <= 3 ? 'top' : ''}">${row.position}</td>
                <td><strong>${row.name}</strong></td>
                ${isConstructors ? '' : `<td class="standings-team">${row.team}</td>`}
                <td class="standings-change ${changeClass}">${changeIcon} ${row.change !== 0 ? Math.abs(row.change) : ''}</td>
                <td class="standings-points">${row.points}</td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
}

// ============================================================
// Сторінка: Легенди
// ============================================================
async function renderLegends() {
  const main = document.getElementById('main');
  allLegends = await getLegends();
  main.innerHTML = `
    <div class="page"><div class="container">
      <div class="page-header">
        <span class="accent-label">Історія</span>
        <h1 class="section-title">Легенди Формули 1</h1>
        <p class="section-subtitle">Видатні пілоти, які змінили автоспорт назавжди. Фото з Hall of Fame formula1.com. Натисніть на легенду для детальної інформації.</p>
      </div>
      <div class="grid-cards">${allLegends.map((l, i) => legendCardHTML(l, i)).join('')}</div>
    </div></div>
  `;
  attachCardClicks(main);
  attachAllImgErrors(main);
}

function legendCardHTML(l, index) {
  const delay = (index % 8) + 1;
  return `
    <div class="card card-hover legend-card animate-fade-up delay-${delay}" data-legend-id="${l.id}">
      <div class="legend-card-photo">
        <img src="${l.photo}" alt="${l.name}" loading="lazy" />
      </div>
      <div class="legend-card-body">
        <div class="legend-card-top">
          <div>
            <div class="legend-name">${l.flag} ${l.name}</div>
            <div class="legend-years">${l.years} · ${l.country}</div>
          </div>
        </div>
        <div class="legend-stats">
          <div class="legend-stat"><div class="legend-stat-value">${l.championships}</div><div class="legend-stat-label">Титули</div></div>
          <div class="legend-stat"><div class="legend-stat-value">${l.wins}</div><div class="legend-stat-label">Перемоги</div></div>
          <div class="legend-stat"><div class="legend-stat-value">${l.poles}</div><div class="legend-stat-label">Поули</div></div>
          <div class="legend-stat"><div class="legend-stat-value">${l.podiums}</div><div class="legend-stat-label">Подіуми</div></div>
        </div>
        <p class="legend-bio">${l.bio}</p>
        <blockquote class="legend-quote">&laquo;${l.quote}&raquo;</blockquote>
      </div>
    </div>
  `;
}

// --- Старт ---
document.addEventListener('DOMContentLoaded', init);
