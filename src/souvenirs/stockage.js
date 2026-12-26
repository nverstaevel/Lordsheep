/* ---------- Le stockage : ce que la planète garde d'une visite à l'autre ---------- */
/* Stockage : base de l'artifact si disponible, sinon stockage du navigateur */
const store = (() => {
  let ready = null;
  const init = () =>
    ready ||
    (ready = (async () => {
      try {
        const use = window.claude && window.claude.use;
        if (typeof use !== 'function') return null;
        const to = () => new Promise(r => setTimeout(() => r(null), 8000));
        const db = await Promise.race([use('db'), to()]),
          u = await Promise.race([use('user'), to()]);
        if (!db || !u) return null;
        const id = await u.id();
        return id ? { db, base: 'data/users/' + id + '/' } : null;
      } catch (e) {
        return null;
      }
    })());
  const ls = {
    get(k) {
      try {
        const v = localStorage.getItem('lordsheep.' + k);
        return v ? JSON.parse(v) : null;
      } catch (e) {
        return null;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem('lordsheep.' + k, JSON.stringify(v));
      } catch (e) {}
    }
  };
  return {
    async get(k) {
      const r = await init();
      if (r) {
        try {
          const sn = await r.db.doc(r.base + k).get();
          if (sn.exists) return JSON.parse(sn.data().json);
        } catch (e) {}
      }
      return ls.get(k);
    },
    async set(k, v) {
      ls.set(k, v);
      const r = await init();
      if (r) {
        try {
          await r.db.doc(r.base + k).set({ json: JSON.stringify(v), t: Date.now() });
        } catch (e) {}
      }
    }
  };
})();
