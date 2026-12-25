/* ================= v166 : les gestes du quotidien =================
   S'étirer, se secouer, humer, se laver : chacun à sa façon. Le loup s'incline puis tend les reins, le cerf creuse le dos, l'ours s'assoit pour se gratter le ventre, le lynx se lave la joue. */
const GQL = { sheep: ['ebroue', 'pietine', 'rumine', 'rumine'], deer: ['hume', 'hume', 'rumine', 'pietine', 'lisse'], camel: ['rumine', 'rumine', 'hume', 'pietine'], fox: ['toilette', 'ebroue', 'hume', 'toilette'], wolf: ['toilette', 'ebroue', 'hume', 'hume'], bear: ['ventre', 'ventre', 'hume', 'ebroue'], boar: ['hume', 'ebroue', 'pietine'], kid: ['ebroue', 'hume'], ibex: ['rumine', 'pietine', 'lisse'], lynx: ['toilette', 'toilette', 'ebroue'] };
const GQT = { ebroue: n => n + ' se secoue, du museau jusqu’à la queue', hume: n => n + ' lit le vent', toilette: n => n + ' fait sa toilette, avec beaucoup de sérieux', ventre: n => n + ' s’est assis pour se gratter le ventre', pietine: n => n + ' tape du pied. L’herbe n’a rien fait', rumine: n => n + ' rumine, les yeux ailleurs', lisse: n => n + ' se lisse le flanc' }; Object.assign(RNT, GQT);
Object.assign(RND, { ebroue: 1.9, hume: 4.6, toilette: 7.5, ventre: 6, pietine: 3.4, rumine: 9, lisse: 5 });
const GQS = { ebroue: 1.1, hume: 2.4, toilette: 4, ventre: 3, pietine: 1.6, rumine: 5, lisse: 2.6 };
/* les poses, dans la suite de rnQ */
function gqPose(G, q, o) { const t = G.t, k = G.k, d = G.d; if (!GQT[k]) return; const u = rnDoux(rnBosse(t, .1, .7, d - .8, d - .1)), chat = G.b === 'fox' || G.b === 'wolf' || G.b === 'lynx', bas = q.f > .5;
  if (k === 'ebroue') { o.h = .22 * u; o.y = 0; }
  else if (k === 'hume') { /* le nez monte, prend une odeur, cherche d'un côté puis de l'autre */ o.h = (G.b === 'camel' ? -.5 : -.34) * u + .05 * u * Math.sin(t * 13) * (t % 1.5 < .8 ? 1 : 0); o.y = .55 * u * Math.sin(t * 1.3) * G.s; }
  else if (k === 'toilette') { if (!bas) o.as = u > .1 ? 1 : 0; const joue = G.b === 'lynx' && t > d * .5; /* la patte d'abord, puis la joue */ o.h = joue ? .3 + .22 * Math.sin(t * 5) : .85 * u + .1 * Math.sin(t * 7) * u; o.y = G.s * u * (joue ? .75 + .2 * Math.sin(t * 5 + 1) : t > d * .5 ? 1.35 : .5); }
  else if (k === 'ventre') { if (!bas) o.as = u > .1 ? 1 : 0; o.h = .55 * u; o.y = .15 * G.s * Math.sin(t * 2.2); }
  else if (k === 'pietine') { o.h = .5 * u; o.y = .12 * G.s; }
  else if (k === 'rumine') { o.h = -.02 + .035 * Math.sin(t * 6.4) * u; o.y = (G.b === 'camel' ? .1 : .05) * Math.sin(t * 3.2) * u + .35 * G.s * u; }
  else if (k === 'lisse') { o.h = (.3 + .12 * Math.sin(t * 6)) * u; o.y = 1.4 * G.s * u; } }
/* ce qui va vite */
function gqVif(G, r, rdt) { const t = G.t, k = G.k; if (k === 'ebroue') { /* la secousse part de la tête et descend jusqu'à la queue */ const a = rnBosse(t, .1, .35, .9, 1.3), b = rnBosse(t, .35, .65, 1.3, 1.75); r.y += .5 * a * Math.sin(t * 40); _roul += .2 * b * Math.sin(t * 40 - 1.2); r.hm_qv = .9 * rnBosse(t, .7, .9, 1.5, 1.85) * Math.sin(t * 40 - 2.4); }
  else if (k === 'pietine') { const v = Math.sin(t * 5.2); r.a = Math.max(r.a, .26 * rnBosse(t, .2, .5, G.d - .7, G.d - .2)); r.ph += rdt * 5.2 * (v > 0 ? 1 : .25); }
  else if (k === 'ventre') { const u = rnBosse(t, .9, 1.3, G.d - 1.3, G.d - .8); _roul += .045 * u * Math.sin(t * 17); r.a = Math.max(r.a, .3 * u); r.ph += rdt * 17 * u; } }
/* s'étirer : l'avant, puis les reins ; ou le dos creusé */
function gqEtire(r, x) { const s = Math.sin(Math.PI * x), b = r.gq_b; if (b === 'fox' || b === 'wolf' || b === 'lynx') { const v = x > .5 ? 1 : -.62; r.h -= x > .5 ? .03 : -.01; r.hm_ql = lerp(r.hm_ql || 0, .7, .1); return .36 * v * Math.abs(Math.sin(2 * Math.PI * x)); } if (b === 'bear') { _roul += .1 * Math.sin(x * 12) * s; return -.16 * s; } if (b === 'deer' || b === 'ibex' || b === 'camel') { r.dm_n = (r.dm_n || 0) - .25 * s; return -.12 * s; } return .24 * s; }
/* les oreilles suivent le geste */
function gqOr(G, P) { const k = G.k; if (k === 'baille' || k === 'atchoum' || k === 'ebroue') return P.co * .85; if (k === 'gratte') return P.co * .6; if (k === 'hume' || k === 'papillon' || k === 'flocon' || k === 'voir') return -P.dr; if (k === 'rumine') return P.co * .25; return null; }
