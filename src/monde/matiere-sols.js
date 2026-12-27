/* ================= v182 : la matière des sols =================
   Le sol était lisse comme une feuille, à côté de bêtes et d'arbres dessinés au trait. Chaque terrain reçoit sa matière, dessinée elle aussi :
   des touches d'herbe couchées par le vent, des rides dans le sable, des cailloux dans la terre, des fissures dans la roche, des vagues dans la neige.
   Tout est peint une seule fois dans une petite image qui se répète ; de loin, le même dessin revient en plus grand. */
const SOT = { on: 1, k: { value: 1 }, t: { value: null } };
{
  const N = 512,
    r = hasardSeme(1820),
    T = r1 => r1 * N,
    can = f => {
      const c = document.createElement('canvas');
      c.width = c.height = N;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.fillStyle = 'rgb(128,128,128)';
      x.fillRect(0, 0, N, N);
      x.lineCap = x.lineJoin = 'round';
      f(x);
      return x.getImageData(0, 0, N, N).data;
    };
  /* chaque motif qui touche un bord est redessiné de l'autre côté : l'image se répète sans couture */
  const partout = (x, px, py, m, f) => {
    for (const a of [-N, 0, N])
      for (const b of [-N, 0, N]) {
        const X = px + a,
          Y = py + b;
        if (X < -m || Y < -m || X > N + m || Y > N + m) continue;
        x.save();
        x.translate(X, Y);
        f(x);
        x.restore();
      }
  };
  const flux = (X, Y) => 0.9 * Math.sin((X * TAU) / N + 1) + 0.8 * Math.sin(((Y * TAU) / N) * 2 + (X * TAU) / N),
    gris = (v, a) => `rgba(${v},${v},${v},${a})`;
  const taches = (x, n, a0, a1) => {
    for (let i = 0; i < n; i++) {
      const X = T(r()),
        Y = T(r()),
        s = 14 + 30 * r(),
        g = r() < 0.5 ? a0 : a1,
        P = Array.from({ length: 9 }, (_, k) => 0.7 + 0.5 * r());
      partout(x, X, Y, 60, x => {
        x.fillStyle = gris(g, 0.5);
        x.beginPath();
        for (let k = 0; k <= 9; k++) {
          const u = ((k % 9) * TAU) / 9,
            v = ((k + 0.5) * TAU) / 9,
            p = P[k % 9] * s;
          k
            ? x.quadraticCurveTo(Math.cos(v - TAU / 9) * s * 1.15, Math.sin(v - TAU / 9) * s * 1.15, Math.cos(u) * p, Math.sin(u) * p)
            : x.moveTo(Math.cos(u) * p, Math.sin(u) * p);
        }
        x.fill();
      });
    }
  };
  /* l'herbe : des touffes de trois à cinq brins, un côté dans l'ombre, l'autre au soleil */
  const herbe = can(x => {
    taches(x, 34, 112, 146);
    for (let i = 0; i < 210; i++) {
      const X = T(r()),
        Y = T(r()),
        a = flux(X, Y) + (r() - 0.5) * 0.7,
        n = 3 + ((r() * 3) | 0),
        L = 9 + 9 * r(),
        cl = r() < 0.38;
      partout(x, X, Y, 26, x => {
        x.rotate(a);
        for (let k = 0; k < n; k++) {
          const u = (k - (n - 1) / 2) * 0.34;
          x.strokeStyle = gris(cl ? 205 : 44, 0.92);
          x.lineWidth = 2.5;
          x.beginPath();
          x.moveTo(k * 2.4 - n, 0);
          x.quadraticCurveTo(k * 2.4 - n + Math.sin(u) * L * 0.3, -L * 0.6, k * 2.4 - n + Math.sin(u) * L, -L * Math.cos(u));
          x.stroke();
        }
      });
    }
  });
  /* le sable : des rides interrompues, claires d'un côté, et quelques grains */
  const sable = can(x => {
    const y0 = (k, u) => (k * N) / 16 + 9 * Math.sin(((u * TAU) / N) * 2 + k * 0.9 * 0 + 1) + 5 * Math.sin(((u * TAU) / N) * 5 + 2);
    for (let k = 0; k < 16; k++)
      for (const [dy, g, w] of [
        [0, 48, 3.6],
        [4.8, 212, 3.4]
      ]) {
        const d = Array.from({ length: 7 }, () => [T(r()), 40 + 70 * r()]);
        for (const [s, l] of d)
          for (const o of [-N, 0])
            for (const oy of [-N, 0, N]) {
              x.strokeStyle = gris(g, 0.85);
              x.lineWidth = w;
              x.beginPath();
              for (let u = 0; u <= l; u += 6) {
                const X = s + o + u,
                  Y = y0(k, X) + dy + oy;
                u ? x.lineTo(X, Y) : x.moveTo(X, Y);
              }
              x.stroke();
            }
      }
    for (let i = 0; i < 300; i++) {
      const X = T(r()),
        Y = T(r()),
        g = r() < 0.6 ? 60 : 215;
      partout(x, X, Y, 4, x => {
        x.fillStyle = gris(g, 0.8);
        x.beginPath();
        x.arc(0, 0, 0.9 + 1.1 * r(), 0, TAU);
        x.fill();
      });
    }
  });
  /* la roche : des plaques, chacune son ton, un joint sombre entre elles et une arête claire */
  const roche = (() => {
    const P = Array.from({ length: 44 }, () => [T(r()), T(r()), r()]),
      D = new Uint8ClampedArray(N * N * 4),
      q = new Float32Array(N * N);
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const wx = i + 7 * Math.sin(((j * TAU) / N) * 6),
          wy = j + 7 * Math.sin(((i * TAU) / N) * 5 + 1);
        let a = 1e9,
          b = 1e9,
          t = 0;
        for (const p of P) {
          let u = Math.abs(p[0] - wx),
            v = Math.abs(p[1] - wy) * 1.5;
          if (u > N / 2) u = N - u;
          if (v > N * 0.75) v = N * 1.5 - v;
          const d = Math.hypot(u, v);
          if (d < a) {
            b = a;
            a = d;
            t = p[2];
          } else if (d < b) b = d;
        }
        const e = b - a,
          w = clamp(
            1.1 + 1.5 * Math.sin(((i * TAU) / N) * 3 + 2 * Math.sin(((j * TAU) / N) * 2)) * Math.cos(((j * TAU) / N) * 3 + 1),
            0,
            1.5
          ),
          ha = t > 0.55 && (i + j) % 9 < 1.8 && e > 9 && e < 30 ? -26 : 0;
        D[(j * N + i) * 4] = e < 3.4 * w ? 44 : e < 7 * w ? 172 : 104 + 48 * t + ha;
      }
    return D;
  })();
  /* la terre : des cailloux ronds cernés, avec leur petite ombre, et des miettes */
  const terre = can(x => {
    taches(x, 26, 108, 148);
    for (let i = 0; i < 95; i++) {
      const X = T(r()),
        Y = T(r()),
        s = 2.5 + 7 * r() * r(),
        a = r() * TAU,
        g = 168 + 60 * r();
      partout(x, X, Y, 16, x => {
        x.rotate(a);
        x.fillStyle = gris(48, 0.55);
        x.beginPath();
        x.ellipse(1.6, 2, s * 1.35, s, 0, 0, TAU);
        x.fill();
        x.fillStyle = gris(g | 0, 1);
        x.strokeStyle = gris(24, 0.95);
        x.lineWidth = 2.4;
        x.beginPath();
        x.ellipse(0, 0, s * 1.2, s * 0.85, 0, 0, TAU);
        x.fill();
        x.stroke();
      });
    }
    for (let i = 0; i < 260; i++) {
      const X = T(r()),
        Y = T(r()),
        a = r() * 3,
        l = 2 + 5 * r();
      partout(x, X, Y, 10, x => {
        x.rotate(a);
        x.strokeStyle = gris(r() < 0.7 ? 66 : 196, 0.7);
        x.lineWidth = 1.6;
        x.beginPath();
        x.moveTo(-l, 0);
        x.lineTo(l, 0);
        x.stroke();
      });
    }
  });
  const D = new Uint8Array(N * N * 4);
  for (let i = 0; i < N * N * 4; i += 4) {
    D[i] = herbe[i];
    D[i + 1] = sable[i];
    D[i + 2] = roche[i];
    D[i + 3] = terre[i];
  }
  const t = new THREE.DataTexture(D, N, N, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  t.needsUpdate = true;
  SOT.t.value = t;
}
