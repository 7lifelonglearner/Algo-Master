// Sauvegarde locale : plusieurs profils par appareil (salle informatique, famille), export/import.
const KEY = 'algomaster:v1';
const listeners = new Set();

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

function newProfile(name = '') {
  return {
    id: 'p' + Math.random().toString(36).slice(2, 10),
    name,
    created: Date.now(),
    xp: 0,
    streak: { last: null, count: 0, best: 0 },
    lessons: {},
    ex: {},
    evals: {},
    exams: {},
    placement: {},
    ch: {},
    daily: {},
    badges: {},
    files: [],
    seen: {},
    stats: { runs: 0, checks: 0, prints: 0 },
    settings: { theme: null, codeSize: 15, arrow: true },
  };
}

function read() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.profiles) return s;
  } catch { /* stockage indisponible */ }
  const p = newProfile();
  return { current: p.id, profiles: { [p.id]: p } };
}

let state = read();
let memoryOnly = false;
let timer;

function persist() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch { memoryOnly = true; }
  }, 120);
}

export const store = {
  get p() { return state.profiles[state.current]; },
  get all() { return Object.values(state.profiles); },
  get memoryOnly() { return memoryOnly; },
  today,
  save() { persist(); listeners.forEach((f) => f()); },
  saveQuiet() { persist(); },
  on(f) { listeners.add(f); return () => listeners.delete(f); },
  create(name) {
    const p = newProfile(name);
    state.profiles[p.id] = p;
    state.current = p.id;
    this.save();
    return p;
  },
  switchTo(id) { if (state.profiles[id]) { state.current = id; this.save(); } },
  remove(id) {
    delete state.profiles[id];
    if (!Object.keys(state.profiles).length) { const p = newProfile(); state.profiles[p.id] = p; }
    if (!state.profiles[state.current]) state.current = Object.keys(state.profiles)[0];
    this.save();
  },
  exportJSON() {
    return JSON.stringify({ app: 'algo-master', version: 1, exported: new Date().toISOString(), profile: this.p }, null, 1);
  },
  importJSON(text) {
    const d = JSON.parse(text);
    const p = d && d.profile;
    if (!p || !p.id || typeof p.ex !== 'object') throw new Error('Ce fichier n’est pas une sauvegarde Algo Master.');
    const base = newProfile();
    const merged = { ...base, ...p, settings: { ...base.settings, ...(p.settings || {}) }, stats: { ...base.stats, ...(p.stats || {}) } };
    state.profiles[merged.id] = merged;
    state.current = merged.id;
    this.save();
    return merged;
  },
  touchStreak() {
    const p = this.p;
    const t = today();
    if (p.streak.last === t) return false;
    const y = new Date(); y.setDate(y.getDate() - 1);
    const yest = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`;
    p.streak.count = p.streak.last === yest ? p.streak.count + 1 : 1;
    p.streak.best = Math.max(p.streak.best || 0, p.streak.count);
    p.streak.last = t;
    return true;
  },
  streakAlive() {
    const p = this.p;
    if (!p.streak.last) return 0;
    const t = today();
    const y = new Date(); y.setDate(y.getDate() - 1);
    const yest = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`;
    return p.streak.last === t || p.streak.last === yest ? p.streak.count : 0;
  },
};
