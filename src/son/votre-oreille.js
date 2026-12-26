/* ================= v203 : à votre oreille =================
   Chaque instrument s'essaie d'un doigt. Celui qu'on écarte ne chantera plus l'air : un autre, parmi ceux qu'on aime, prend sa place. */
class OreilleDuPromeneur {
  non = {};
  L = [['whistle', 'Flûte irlandaise'], ['violon', 'Violon'], ['harpe', 'Harpe'], ['piano', 'Piano'], ['concertina', 'Concertina'], ['uilleann', 'Cornemuse douce'], ['cello', 'Violoncelle'], ['flute', 'Flûte traversière'], ['ocarina', 'Ocarina'], ['ney', 'Flûte de roseau'], ['kalimba', 'Kalimba'], ['hang', 'Tambour d’acier'], ['boite', 'Boîte à musique'], ['celesta', 'Célesta'], ['vibra', 'Vibraphone'], ['verre', 'Verres frottés'], ['cor', 'Cor'], ['choeur', 'Chœur']];

  convient(i) { if (!this.non[i]) return i; const O = this.L.map(x => x[0]).filter(k => !this.non[k]); if (!O.length) return i; let h = 0; for (const c of i + MU.cur) h = (h * 31 + c.charCodeAt(0)) >>> 0; return O[h % Math.min(6, O.length)]; }

  noter() { for (const b of document.querySelectorAll('#mqI button[data-i]')) b.setAttribute('aria-pressed', this.non[b.dataset.i] ? 'false' : 'true'); }
}
const MQ = new OreilleDuPromeneur();
 
function mqJoue(i) { if (!AU || !AU.czM || AU.ctx.state !== 'running' || !MU.bus || sndMode) return; const t = AU.ctx.currentTime + .08, u = .29, B = 60 + (i === 'cello' || i === 'cor' ? -12 : i === 'whistle' ? 12 : 5); let f = 0; [0, 1].forEach(b => { for (const [p, x, l] of THM.maj[b]) { if (b && p > 8) continue; const a = t + (b * 12 + p) * u; MU.nombre(i, B + x, a, (MUV[i] || .1) * 1.25, MUI[i].s ? Math.min(2.8, l * u * .97) : 0, 0); f = Math.max(f, a + l * u); } }); AU.czNext = Math.max(AU.czNext, f + .4); }
 
{ const s = $('czpMu'); if (s) { const y = document.createElement('style'); y.textContent = '#mqI{grid-column:1/-1;border:0;margin:0;padding:0}#mqI summary{cursor:pointer;padding:9px 2px;font-size:calc(15px*var(--czt,1))}#mqI p{margin:2px 0 8px;font-size:calc(14px*var(--czt,1));opacity:.85}#mqI div{display:flex;flex-wrap:wrap;gap:7px}#mqI div button{width:auto;flex:0 1 auto;min-height:40px;margin:0;padding:7px 12px;font-size:calc(14.5px*var(--czt,1));white-space:normal}#mqI button[aria-pressed=false]{opacity:.62;text-decoration:line-through}'; document.head.append(y);
  const d = document.createElement('details'); d.id = 'mqI'; d.innerHTML = '<summary>🎻 Les instruments de l’air</summary><p>Touchez un instrument pour l’écouter. Touchez-le encore pour l’écarter de la ballade, ou l’y remettre.</p><div>' + MQ.L.map(([k, n]) => `<button type="button" data-i="${k}" aria-pressed="true">${n}</button>`).join('') + '</div>'; s.closest('label').after(d); let der = '';
  d.addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (!b) return; e.stopPropagation(); const k = b.dataset.i; if (der === k || MQ.non[k]) { if (MQ.non[k]) delete MQ.non[k]; else if (MQ.L.filter(x => !MQ.non[x[0]]).length > 1) MQ.non[k] = 1; store.set('czMq', Object.keys(MQ.non)); MQ.noter(); } der = k; if (!MQ.non[k]) mqJoue(k); }); } }
setTimeout(() => store.get('czMq').then(x => { if (Array.isArray(x)) for (const k of x) if (MQ.L.some(l => l[0] === k)) MQ.non[k] = 1; MQ.noter(); }), 0);
