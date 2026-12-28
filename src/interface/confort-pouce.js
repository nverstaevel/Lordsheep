/* ================= v162 : le confort du pouce ================= */
{
  const s = document.createElement('style');
  s.textContent = `
#czTh{display:none;position:fixed;right:max(14px,env(safe-area-inset-right));bottom:calc(max(14px,env(safe-area-inset-bottom)) + 222px);z-index:26;width:50px;height:50px;padding:0;font-size:22px;opacity:.92}
@media (pointer:coarse) and (max-width:700px) and (orientation:portrait){body.cozy #czTh{display:block}body.cozy #czBar #czMenu{display:none}}
body.czquiet #czTh{opacity:.15}body.ouv #czTh{opacity:0!important}body.ua #czTh,body.photo #czTh,body.phs #czTh,body.gu #czTh,body.cyc #czTh{display:none!important}
#czBar .czb{min-height:44px;min-width:44px}.czov .head .czb{padding:2px 12px;flex:none}.czov .head{position:sticky;top:-27px;margin:-26px -30px 6px;padding:20px 30px 8px;background:#fffaf0;border-radius:28px 28px 0 0;z-index:4;align-items:center}.czov .head .czb{min-height:44px!important}
#thO{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:4px;border-radius:16px;background:#efe5d2}#thO button{justify-content:center;text-align:center;border:0;background:none;padding:6px 2px;min-height:44px;align-items:center;font-size:calc(15px * var(--czt,1));color:#5a4c40}#thO button[aria-selected=true]{background:#fffaf0;color:#2a201a;font-weight:700;box-shadow:0 1px 4px #0002}
.czlist [data-o].thc{display:none!important}#czPanel .czdt.plat{border:0;background:none}#czPanel .czdt.plat>summary{display:none}#czPanel .czdt.plat>div{padding:0}#czPanel .czdt.plat .czlist button{background:#f4ecdd}
.czrg{white-space:nowrap}.czrg select{white-space:normal;min-width:0;flex:0 1 auto;min-height:44px;max-width:62%}.czrg input{min-height:44px;min-width:0}.czrg{padding:0 16px;min-height:46px}#czpFs{justify-content:flex-start}
#thF{display:grid;grid-template-columns:1fr;gap:8px;margin:4px 0 12px}#thF input{font:inherit;font-size:max(16px,1em);min-height:44px;padding:4px 14px;border:0;border-radius:16px;background:#f4ecdd;color:#2a2a35;min-width:0;width:100%;box-sizing:border-box}#thF div{display:flex;gap:6px}#thF button{flex:1;font:inherit;font-size:15px;min-height:44px;border:0;border-radius:16px;background:#f4ecdd;color:#2a2a35;cursor:pointer;padding:4px 6px}#thF button[aria-pressed=true]{background:#dff0d0;border-color:#5c8a3a}
#czbL .thc{display:none!important}#thV{color:#4a5262;font-style:italic;margin:8px 0;min-height:1.5em}
@media (max-width:600px){#czPanel{place-items:end center;padding:10px 8px max(10px,env(safe-area-inset-bottom))}#czPanel .czcard{padding:18px 16px}#czPanel h2{font-size:25px;margin-bottom:8px}}`;
  document.head.appendChild(s);
}
/* le menu, sous le pouce */
{
  const b = document.createElement('button');
  b.id = 'czTh';
  b.className = 'czb';
  b.textContent = '☰';
  b.setAttribute('aria-label', 'Menu');
  document.body.appendChild(b);
  b.addEventListener('click', () => $('czMenu').click());
}
/* trois onglets au lieu d'une longue liste */
class ConfortDuPouce {
  o = 0;
  pret = 0;
  f = 1;

  tableau(i) {
    this.o = i;
    [...$('thO').children].forEach((b, k) => {
      b.setAttribute('aria-selected', k === i);
      b.tabIndex = k === i ? 0 : -1;
    });
    for (const e of $('czPanel').querySelectorAll('[data-o]')) e.classList.toggle('thc', +e.dataset.o !== i);
    $('czPanel').firstElementChild.scrollTop = 0;
  }

  ranger() {
    if (this.pret) return;
    this.pret = 1;
    const L = $('czPanel').querySelector('.czlist'),
      t = document.createElement('div');
    t.id = 'thO';
    t.setAttribute('role', 'tablist');
    ['🌍 Regarder', '📖 Souvenirs', '🎚️ Réglages'].forEach((n, i) => {
      const b = document.createElement('button');
      b.textContent = n;
      b.setAttribute('role', 'tab');
      b.addEventListener('click', () => this.tableau(i));
      t.appendChild(b);
    });
    t.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (d) {
        e.preventDefault();
        this.tableau((this.o + d + 3) % 3);
        t.children[this.o].focus();
      }
    });
    $('czpRes').after(t);
    for (const k of ['czpBook', 'czpDes', 'czpHis', 'czpJou', 'czpAlm', 'czpCar'])
      if ($(k)) {
        L.appendChild($(k));
        $(k).dataset.o = 1;
      }
    const R = $('czpDay').closest('details');
    R.classList.add('plat');
    R.open = true;
    R.dataset.o = 2;
    $('czpNew').dataset.o = 2;
    const j = L.querySelector('a[href]');
    if (j) {
      j.dataset.o = 2;
      L.appendChild($('czpNew'));
      L.appendChild(j);
    }
    for (const e of L.children) if (e !== t && e.id !== 'czpRes' && !e.dataset.o) e.dataset.o = 0;
    this.tableau(0);
  }
}
const confortDuPouce = new ConfortDuPouce();

/* le carnet : ce qu'on a trouvé d'abord, et une recherche sans accents */
