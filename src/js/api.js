
import {
  drivers,
  teams,
  calendar,
  standings,
  legends,
  tracks,
} from '../data/f1-data.js';

// Базові URL-и для потенційних API
const API_ENDPOINTS = {
  ergast: 'https://ergast.com/api/f1',
  openf1: 'https://api.openf1.org/v1',
  f1official: 'https://www.formula1.com/en',
};

// Прапорець використання реального API
const USE_LIVE_API = false;

// Утиліта: безпечний fetch з таймаутом
async function fetchJSON(url, { timeout = 8000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

// Пілоти (дані з formula1.com/en/drivers)
export async function getDrivers() {
  if (USE_LIVE_API) {
    // TODO: API-інтеграція
    // const data = await fetchJSON(`${API_ENDPOINTS.ergast}/2026/drivers.json`);
    // return data.MRData.DriverTable.Drivers.map(normalizeDriver);
  }
  return drivers;
}

// Команди (дані з formula1.com/en/teams)
export async function getTeams() {
  if (USE_LIVE_API) {
    // TODO: API-інтеграція
    // const data = await fetchJSON(`${API_ENDPOINTS.ergast}/2026/constructors.json`);
    // return data.MRData.ConstructorTable.Constructors.map(normalizeTeam);
  }
  return teams;
}

// Календар (дані з formula1.com/en/racing/2026)
export async function getCalendar() {
  if (USE_LIVE_API) {
    // TODO: API-інтеграція
    // const data = await fetchJSON(`${API_ENDPOINTS.ergast}/2026.json`);
    // return data.MRData.RaceTable.Races.map(normalizeRace);
  }
  return calendar;
}

// Заліки (дані з formula1.com/en/results/2026)
export async function getStandings() {
  if (USE_LIVE_API) {
    // TODO: API-інтеграція
    // const data = await fetchJSON(`${API_ENDPOINTS.ergast}/2026/driverStandings.json`);
    // return normalizeStandings(data);
  }
  return standings;
}

// Легенди (статичні — не з API)
export async function getLegends() {
  return legends;
}

// Траси (дані з formula1.com)
export async function getTracks() {
  return tracks;
}

// Наступна гонка
export async function getNextRace() {
  const races = await getCalendar();
  const now = Date.now();
  return races.find((r) => new Date(r.date).getTime() > now) || races[races.length - 1];
}

export { API_ENDPOINTS };
