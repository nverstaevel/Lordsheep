/* Lit src/ : le script concaténé, l'arbre, les portées, et de quel fichier vient chaque position */
const fs = require('fs'),
  acorn = require('acorn'),
  escope = require('eslint-scope'),
  MagicString = require('magic-string').default || require('magic-string');
module.exports = (S = require('path').join(__dirname, '..', 'src')) => {
  const O = fs
      .readFileSync(S + '/ordre.txt', 'utf8')
      .split('\n')
      .filter(Boolean),
    J = O.filter(f => f.endsWith('.js'));
  let code = '';
  const P = [];
  for (const f of J) {
    let t = fs.readFileSync(S + '/' + f, 'utf8');
    P.push({ f, a: code.length, b: code.length + t.length, t, m: new MagicString(t) });
    code += t;
  }
  P.forEach(p => {
    p.a += 2;
    p.b += 2;
  });
  code = '{\n' + code + '}\n';
  const ast = acorn.parse(code, { ecmaVersion: 2022, sourceType: 'script', ranges: true }),
    sm = escope.analyze(ast, { ecmaVersion: 2022, sourceType: 'script' });
  const de = o => P.find(p => o >= p.a && o < p.b);
  const E = {
    S,
    O,
    J,
    P,
    code,
    ast,
    sm,
    de,
    change(a, b, t) {
      const p = de(a);
      p.m.overwrite(a - p.a, b - p.a, t);
      p.ch = 1;
    },
    ote(a, b) {
      const p = de(a);
      p.m.remove(a - p.a, b - p.a);
      p.ch = 1;
    },
    avant(a, t) {
      const p = de(a);
      p.m.appendLeft(a - p.a, t);
      p.ch = 1;
    },
    ecrit() {
      let n = 0;
      for (const p of P)
        if (p.ch) {
          fs.writeFileSync(S + '/' + p.f, p.m.toString());
          n++;
        }
      return n;
    },
    txt: n => code.slice(n.start, n.end)
  };
  E.bloc = sm.scopes
    .filter(s => s.type === 'block' && s.upper && s.upper.type === 'global')
    .sort((a, b) => b.variables.length - a.variables.length)[0];
  return E;
};
