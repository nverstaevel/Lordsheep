/**
 * Chaque appel ocean.x(), Sphere.x() ou this.x() trouve-t-il sa méthode ? Répond en quelques secondes, sans navigateur.
 * Ne voit pas les gestes appelés sur une bête quelconque (e.x()) : un geste commun à plusieurs espèces se met dans Animal.
 */
const E = require('./lire-source')(),
  walk = require('acorn-walk'),
  B = E.ast.body.find(n => n.type === 'BlockStatement').body;
const un = s => s.replace(/\s+/g, ' ').slice(0, 60);
const cl = new Map(
    B.filter(n => n.type === 'ClassDeclaration').map(c => [
      c.id.name,
      { n: c, sup: c.superClass && E.txt(c.superClass), i: new Set(), s: new Set() }
    ])
  ),
  inst = new Map();
for (const s of B)
  if (s.type === 'VariableDeclaration')
    for (const d of s.declarations)
      if (d.init) {
        const m = E.txt(d.init).match(/^new (\w+)\(/);
        if (m && cl.has(m[1])) inst.set(d.id.name, m[1]);
      }
for (const c of cl.values()) {
  for (const m of c.n.body.body) if (m.key) (m.static ? c.s : c.i).add(m.key.name);
  walk.simple(c.n, {
    AssignmentExpression(a) {
      const l = a.left;
      if (l.type === 'MemberExpression' && l.object.type === 'ThisExpression' && !l.computed) c.i.add(l.property.name);
    },
    CallExpression(a) {
      if (/^Object\.assign$/.test(E.txt(a.callee)) && a.arguments[0].type === 'ThisExpression')
        for (const o of a.arguments.slice(1))
          if (o.type === 'ObjectExpression') for (const p of o.properties) if (p.key) c.i.add(p.key.name);
    }
  });
}
walk.simple(E.ast, {
  AssignmentExpression(a) {
    const l = a.left;
    if (l.type === 'MemberExpression' && !l.computed && l.object.type === 'Identifier') {
      if (inst.has(l.object.name)) cl.get(inst.get(l.object.name)).i.add(l.property.name);
      else if (cl.has(l.object.name)) cl.get(l.object.name).s.add(l.property.name);
    }
  },
  CallExpression(a) {
    if (E.txt(a.callee) === 'Object.assign') {
      const t = a.arguments[0];
      if (t.type === 'Identifier' && inst.has(t.name))
        for (const o of a.arguments.slice(1))
          if (o.type === 'ObjectExpression') for (const p of o.properties) if (p.key) cl.get(inst.get(t.name)).i.add(p.key.name);
    }
  }
});
const a = (c, m, k) => {
  for (let x = cl.get(c); x; x = cl.get(x.sup)) if (x[k].has(m)) return 1;
  return m in Object.prototype || (k === 's' && (m in Function.prototype || m === 'prototype'));
};
let n = 0,
  ko = [];
walk.fullAncestor(E.ast, (x, _, anc) => {
  if (x.type !== 'MemberExpression' || x.computed) return;
  const p = anc[anc.length - 2],
    appel = p.type === 'CallExpression' && p.callee === x;
  const m = x.property.name,
    o = x.object;
  let c = null,
    k = 'i';
  if (o.type === 'Identifier' && inst.has(o.name)) c = inst.get(o.name);
  else if (o.type === 'Identifier' && cl.has(o.name)) {
    c = o.name;
    k = 's';
  } else if (o.type === 'ThisExpression') {
    for (let i = anc.length - 1; i >= 0; i--) {
      if (/^Function(Expression|Declaration)$/.test(anc[i].type) && !(anc[i - 1].type === 'MethodDefinition')) return;
      if (anc[i].type === 'MethodDefinition' || anc[i].type === 'PropertyDefinition') {
        if (anc[i].static) k = 's';
        c = [...anc].reverse().find(q => q.type === 'ClassDeclaration');
        c = c && c.id.name;
        break;
      }
    }
  }
  if (!c || !cl.has(c)) return;
  if (!appel && k === 'i') return;
  if (c === 'Marcheur' && m === 'ok') return;
  /* le terrain qui lui convient, posé à la naissance */ n++;
  if (!a(c, m, k)) ko.push(`${c}${k === 's' ? '.' : '#'}${m}  ${E.de(x.start).f}  ${un(E.txt(p))}`);
});
console.log(cl.size, 'classes,', inst.size, 'instances,', n, 'appels vérifiés,', ko.length, 'sans méthode');
console.log([...new Set(ko)].join('\n'));
process.exit(ko.length ? 1 : 0);
