/* Converted from the original OpenPID js/core.js into an ES module. */
import { A } from './kernel.js';
/* Core: helpers, progress store (storage adapter), activity log, app context, progress summary. */
{
A.$ = (s, r=document) => r.querySelector(s);
A.$$ = (s, r=document) => [...r.querySelectorAll(s)];
A.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
A.pct = (n, d) => d ? Math.round(n/d*100) : 0;
A.shuffle = (arr, seed) => { const a = arr.slice(); let s = seed || Date.now() % 2147483647 || 1; for (let i = a.length - 1; i > 0; i--) { s = s * 16807 % 2147483647; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
A.reducedMotion = () => (A.store?.state?.settings?.reduceMotion) || matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- event bus ---- */
const ev = {};
A.on = (n, f) => (ev[n] = ev[n] || []).push(f);
A.emit = (n, d) => (ev[n] || []).forEach(f => { try { f(d); } catch (e) { console.error(e); } });

/* ---- storage adapters: local now; a cloud adapter can implement the same three methods later ---- */
class LocalStorageAdapter {
  constructor(key) { this.key = key; this.kind = 'local'; }
  load() { try { return JSON.parse(localStorage.getItem(this.key) || 'null'); } catch (e) { return null; } }
  save(state) { try { localStorage.setItem(this.key, JSON.stringify(state)); return true; } catch (e) { return false; } }
  clear() { try { localStorage.removeItem(this.key); } catch (e) {} }
}
A.LocalStorageAdapter = LocalStorageAdapter;
const fresh = () => ({ v:2, lessons:{}, quizzes:{}, exercises:{}, viewed:{equipment:{}, valves:{}},
  walkthrough:{done:false, step:0, completedAt:null}, drill:{runs:[], best:null},
  sim:{}, final:{attempts:0, best:null, passed:false, last:null}, activity:[], last:null,
  settings:{level:'beginner', consent:{}, reduceMotion:false} });
A.store = {
  adapter: new LocalStorageAdapter('pida-progress-v2'), state: null, available: true,
  init() {
    const loaded = this.adapter.load();
    const base = fresh();
    this.state = loaded && loaded.v === 2 ? deepMerge(base, loaded) : base;
    try { localStorage.setItem('pida-test', '1'); localStorage.removeItem('pida-test'); } catch (e) { this.available = false; }
  },
  save() { this.adapter.save(this.state); },
  update(fn) { fn(this.state); this.save(); A.emit('progress'); },
  reset() { const keep = this.state.settings; this.state = fresh(); this.state.settings = Object.assign(this.state.settings, keep, {consent:{}}); this.save(); A.emit('progress'); },
};
function deepMerge(base, add) { for (const k in add) { if (add[k] && typeof add[k] === 'object' && !Array.isArray(add[k]) && base[k] && typeof base[k] === 'object') base[k] = deepMerge(base[k], add[k]); else base[k] = add[k]; } return base; }

A.log = (text, route) => A.store.update(s => { s.activity.unshift({t:Date.now(), text, route: route || (A.ctx && A.ctx.route) || ''}); s.activity = s.activity.slice(0, 40); });

/* ---- context the assistant can see ---- */
A.ctx = { route:'dashboard', module:null, lesson:null, element:null, tag:null, step:null, quiz:null };
A.setCtx = o => { Object.assign(A.ctx, o); A.emit('ctx'); };

/* ---- progress summary ---- */
A.progress = {
  lessonKey: (m, l) => `${m.id}:${l.id}`,
  module(m) {
    const s = A.store.state, total = m.lessons.length;
    const done = m.lessons.filter(l => s.lessons[this.lessonKey(m, l)]).length;
    const q = s.quizzes[m.id], qpct = q ? A.pct(q.best, q.total) : null;
    const exDone = !!s.exercises[m.exercise.id]?.done;
    const complete = done === total && qpct !== null && qpct >= 70;
    return {total, done, quizPct:qpct, exDone, complete, started: done > 0 || q || exDone};
  },
  summary() {
    const s = A.store.state, mods = A.data.modules.map(m => ({m, st: this.module(m)}));
    const lessonsTotal = mods.reduce((a, x) => a + x.st.total, 0), lessonsDone = mods.reduce((a, x) => a + x.st.done, 0);
    const quizzes = mods.filter(x => x.st.quizPct !== null);
    const quizAvg = quizzes.length ? Math.round(quizzes.reduce((a, x) => a + x.st.quizPct, 0) / quizzes.length) : null;
    const exercises = Object.values(s.exercises).filter(e => e.done).length + (s.walkthrough.done ? 1 : 0) + (s.drill.runs.length ? 1 : 0) + Object.keys(s.sim).length;
    const modulesDone = mods.filter(x => x.st.complete).length;
    const current = mods.find(x => x.st.started && !x.st.complete) || mods.find(x => !x.st.complete) || mods[7];
    const nextLesson = current.m.lessons.find(l => !s.lessons[this.lessonKey(current.m, l)]);
    const overall = A.pct(lessonsDone + quizzes.filter(x => x.st.quizPct >= 70).length + (s.final.passed ? 4 : 0), lessonsTotal + 8 + 4);
    return {mods, lessonsTotal, lessonsDone, quizAvg, exercises, modulesDone, current, nextLesson, overall,
      equipmentViewed:Object.keys(s.viewed.equipment).length, valvesViewed:Object.keys(s.viewed.valves).length};
  },
  achievements() {
    const s = A.store.state, sum = this.summary(), best = s.drill.best;
    return [
      ['First lesson','Complete any lesson.', sum.lessonsDone > 0],
      ['Sheet one signed off','Complete Module 1.', sum.mods[0].st.complete],
      ['Equipment explorer','Open all 14 equipment entries.', sum.equipmentViewed >= A.data.equipment.length],
      ['Valve spotter','Open every valve entry.', sum.valvesViewed >= A.data.valves.length],
      ['Loop closer','Run all four simulator scenarios.', ['A','B','C','D'].every(k => s.sim[k])],
      ['Walked the sheet','Finish the 11-step walkthrough.', s.walkthrough.done],
      ['Sharp eyes','Score 80% or more on the find-it drill.', best !== null && best >= 80],
      ['Halfway','Complete four modules.', sum.modulesDone >= 4],
      ['All eight sheets','Complete all eight modules.', sum.modulesDone === 8],
      ['Plant-ready reader','Pass the final assessment.', s.final.passed],
    ];
  },
};
}
