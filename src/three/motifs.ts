// Bibliothèque de motifs 3D en fil de fer. Le Réalisateur choisit un motif par plan
// (liste et descriptions : MOTIFS ci-dessous, reprises dans agents/realisateur.md).
import * as THREE from 'three';
import {box, circle, cyl, edges, extrude, ico, join, lathe, poly, rng, Segs, tf, torus, wire} from './geo';

const PI = Math.PI;

// Petit personnage low poly (tête, buste, bras, jambes).
const perso = (o = {}, bras: 'bas' | 'haut' = 'bas') => {
  const tete = ico(0.32, 1, {y: 1.75});
  const buste = tf(wire(new THREE.CylinderGeometry(0.36, 0.28, 1.0, 6, 2)), {y: 0.95});
  const jambeG = tf(wire(new THREE.CylinderGeometry(0.13, 0.1, 1.0, 5, 2)), {x: -0.15, y: -0.05});
  const jambeD = tf(wire(new THREE.CylinderGeometry(0.13, 0.1, 1.0, 5, 2)), {x: 0.15, y: -0.05});
  const a = bras === 'haut' ? 2.6 : 0.15;
  const brasG = tf(wire(new THREE.CylinderGeometry(0.09, 0.08, 0.9, 5, 2)), {x: -0.5, y: bras === 'haut' ? 1.75 : 0.95, rz: -a});
  const brasD = tf(wire(new THREE.CylinderGeometry(0.09, 0.08, 0.9, 5, 2)), {x: 0.5, y: bras === 'haut' ? 1.75 : 0.95, rz: a});
  return tf(join(tete, buste, jambeG, jambeD, brasG, brasD), o);
};

const arbre = (): Segs => {
  const r = rng(7);
  const s: Segs = [];
  const branche = (p: THREE.Vector3, dir: THREE.Vector3, len: number, n: number) => {
    const q = p.clone().addScaledVector(dir, len);
    s.push(p.x, p.y, p.z, q.x, q.y, q.z);
    if (n === 0) return;
    for (let i = 0; i < 3; i++) {
      const d = dir.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), (i / 3) * PI * 2 + r()).applyAxisAngle(new THREE.Vector3(1, 0, 0), 0.65 + r() * 0.35);
      d.lerp(dir, 0.12).normalize();
      branche(q, d, len * 0.68, n - 1);
    }
  };
  branche(new THREE.Vector3(0, -2, 0), new THREE.Vector3(0, 1, 0), 1.6, 5);
  // racines
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * PI * 2;
    s.push(0, -2, 0, Math.cos(a) * 1.1, -2.3, Math.sin(a) * 1.1);
  }
  return s;
};

const adn = (): Segs => {
  const s: Segs = [];
  const n = 60;
  const p = (i: number, ph: number): [number, number, number] => [Math.cos(i * 0.35 + ph) * 0.8, -3 + (i / n) * 6, Math.sin(i * 0.35 + ph) * 0.8];
  s.push(...poly(Array.from({length: n + 1}, (_, i) => p(i, 0))), ...poly(Array.from({length: n + 1}, (_, i) => p(i, PI))));
  for (let i = 0; i <= n; i += 3) s.push(...p(i, 0), ...p(i, PI));
  return s;
};

const reseau = (seed = 3, n = 26): Segs => {
  const r = rng(seed);
  const pts = Array.from({length: n}, () => new THREE.Vector3((r() - 0.5) * 4, (r() - 0.5) * 4, (r() - 0.5) * 4));
  const s: Segs = [];
  pts.forEach((a, i) => {
    pts
      .map((b, j) => ({j, d: a.distanceTo(b)}))
      .filter((x) => x.j > i)
      .sort((x, y) => x.d - y.d)
      .slice(0, 2)
      .forEach(({j}) => s.push(a.x, a.y, a.z, pts[j].x, pts[j].y, pts[j].z));
    s.push(...ico(0.08, 0, {x: a.x, y: a.y, z: a.z}));
  });
  return s;
};

const montagne = (): Segs => {
  const g = new THREE.PlaneGeometry(6, 6, 14, 14);
  g.rotateX(-PI / 2);
  const r = rng(11);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    p.setY(i, Math.max(0, 2.6 - Math.hypot(x, z) * 1.0) * (0.8 + r() * 0.4) + r() * 0.15);
  }
  return wire(g);
};

const cerveau = (): Segs => {
  const hemi = (sx: number) => {
    const g = new THREE.IcosahedronGeometry(1, 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const k = 1 + 0.08 * Math.sin(x * 9) * Math.sin(y * 8) * Math.sin(z * 7);
      p.setXYZ(i, x * k * 0.9, y * k * 0.85, z * k * 1.25);
    }
    return tf(wire(g), {x: sx * 0.95});
  };
  return join(hemi(-1), hemi(1));
};

const coeur = () => {
  const pts: [number, number][] = [];
  for (let i = 0; i < 40; i++) {
    const t = (i / 40) * PI * 2;
    pts.push([16 * Math.sin(t) ** 3 / 8, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 8]);
  }
  return extrude(pts, 0.8, 'wire');
};

const engrenage = (n = 12, r = 1.6) => {
  const pts: [number, number][] = [];
  for (let i = 0; i < n * 4; i++) {
    const a = (i / (n * 4)) * PI * 2;
    const rr = i % 4 < 2 ? r : r * 0.82;
    pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
  }
  return join(extrude(pts, 0.5), tf(circle(r * 0.35, 16), {rx: PI / 2}));
};

const etoile = (b = 5, r1 = 1.8, r2 = 0.75) =>
  extrude(Array.from({length: b * 2}, (_, i) => {
    const a = (i / (b * 2)) * PI * 2 + PI / 2;
    const r = i % 2 ? r2 : r1;
    return [Math.cos(a) * r, Math.sin(a) * r] as [number, number];
  }), 0.4, 'wire');

const voiture = () => {
  const profil: [number, number][] = [[-2.2, 0.3], [2.2, 0.3], [2.3, 0.9], [1.3, 1.0], [0.6, 1.7], [-0.9, 1.7], [-1.6, 1.0], [-2.2, 0.95]];
  const corps = extrude(profil, 1.6, 'wire');
  const roue = (x: number, z: number) => torus(0.42, 0.16, 6, 12, {x, y: 0.3, z});
  return join(corps, roue(-1.3, 0.8), roue(1.3, 0.8), roue(-1.3, -0.8), roue(1.3, -0.8));
};

const tracteur = () =>
  join(box(1.8, 0.9, 1.1, {y: 0.9, x: 0.6}), box(1.0, 1.3, 1.1, {x: -0.6, y: 1.6}), torus(0.85, 0.28, 6, 14, {x: -0.8, y: 0.85, z: 0.75}), torus(0.85, 0.28, 6, 14, {x: -0.8, y: 0.85, z: -0.75}), torus(0.45, 0.18, 6, 12, {x: 1.2, y: 0.45, z: 0.7}), torus(0.45, 0.18, 6, 12, {x: 1.2, y: 0.45, z: -0.7}), cyl(0.08, 0.08, 0.9, 6, {x: 1.1, y: 1.7}));

const avion = () =>
  join(
    tf(lathe([[0, -2.4], [0.3, -2.1], [0.4, -1], [0.4, 1.5], [0.25, 2.2], [0, 2.4]], 8), {rz: PI / 2}),
    extrude([[0, 0], [1.2, -2.6], [1.7, -2.6], [0.9, 0]], 0.1, 'edges').map((x) => x),
    tf(extrude([[0, 0], [1.2, -2.6], [1.7, -2.6], [0.9, 0]], 0.1, 'edges'), {rx: PI}),
    tf(extrude([[0, 0], [0.5, 1], [0.9, 1], [0.7, 0]], 0.08, 'edges'), {x: -2.2, y: 0.2}),
  ).map((x, i) => x);

const bateau = () => join(extrude([[-2.4, 0.6], [2.4, 0.6], [1.9, -0.4], [-1.8, -0.4]], 1.4, 'wire'), box(1.6, 0.8, 1.0, {y: 1.0}), cyl(0.25, 0.25, 1.0, 8, {y: 1.8, x: 0.3}));

const fusee = () =>
  join(
    lathe([[0, -1.6], [0.55, -1.5], [0.6, 0], [0.5, 1.0], [0.25, 1.7], [0, 2.1]], 10),
    ...[0, 1, 2].map((i) => tf(extrude([[0, 0], [0.7, -0.6], [0.7, -1.0], [0, -0.5]], 0.06, 'edges'), {x: 0, y: -0.9, ry: (i / 3) * PI * 2, z: 0}).map((v) => v)),
  );

const ville = () => {
  const r = rng(5);
  const s: Segs[] = [];
  for (let i = -3; i <= 3; i++)
    for (let j = -2; j <= 2; j++) {
      if (r() < 0.25) continue;
      const h = 0.4 + r() * r() * 3.5;
      s.push(box(0.55, h, 0.55, {x: i * 0.75, y: h / 2 - 1.5, z: j * 0.75}));
    }
  return join(...s);
};

const usine = () =>
  join(
    box(3.6, 1.2, 1.8, {y: 0.6}),
    ...[0, 1, 2, 3].map((i) => extrude([[0, 0], [0.9, 0], [0.9, 0.6]], 1.8, 'edges').length ? tf(extrude([[0, 0], [0.9, 0], [0.9, 0.6]], 1.8), {x: -1.8 + i * 0.9, y: 1.2}) : []),
    cyl(0.2, 0.25, 2.2, 8, {x: 1.3, y: 2.3, z: 0.4}),
    cyl(0.2, 0.25, 1.8, 8, {x: 0.6, y: 2.1, z: 0.4}),
  );

const maison = () => join(box(2.4, 1.6, 2, {y: 0.8}), tf(extrude([[-1.4, 0], [1.4, 0], [0, 1.2]], 2.2), {y: 1.6}), box(0.5, 0.9, 0.02, {y: 0.45, z: 1.0}));
const magasin = () => join(box(3, 2, 1.6, {y: 1}), tf(extrude([[-1.6, 0], [1.6, 0], [1.6, -0.5], [-1.6, -0.3]], 0.2), {y: 2.05, z: 0.9, rx: 0}), box(1.0, 1.0, 0.02, {x: -0.7, y: 0.9, z: 0.81}), box(0.6, 1.3, 0.02, {x: 0.8, y: 0.65, z: 0.81}));
const sac = () => join(tf(wire(new THREE.BoxGeometry(2, 2.4, 0.9, 2, 3, 1)), {}), torus(0.45, 0.04, 4, 12, {y: 1.2, rx: 0, z: 0.25, s: 1}).map((x) => x), torus(0.45, 0.04, 4, 12, {y: 1.2, z: -0.25}));
const telephone = () => join(box(1.6, 3.2, 0.2), box(1.4, 2.8, 0.01, {z: 0.11}), circle(0.1, 10, 0).map((x) => x));
const ordinateur = () => join(box(3.2, 2.0, 0.15, {y: 1.3}), box(2.9, 1.7, 0.01, {y: 1.3, z: 0.08}), box(0.3, 0.6, 0.15, {y: 0}), box(1.2, 0.08, 0.6, {y: -0.3}));
const appareilPhoto = () => join(box(2.6, 1.6, 1.0), cyl(0.6, 0.6, 0.6, 14, {z: 0.75, rx: PI / 2}), cyl(0.45, 0.5, 0.4, 14, {z: 1.2, rx: PI / 2}), box(0.7, 0.3, 0.6, {x: -0.7, y: 0.95}), cyl(0.15, 0.15, 0.15, 8, {x: 0.9, y: 0.88}));
const pneu = () => {
  const s: Segs[] = [torus(1.5, 0.55, 10, 28)];
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * PI * 2;
    s.push([Math.cos(a) * 2.05, Math.sin(a) * 2.05, -0.3, Math.cos(a + 0.12) * 2.05, Math.sin(a + 0.12) * 2.05, 0.3]);
  }
  return join(...s);
};
const manette = () => join(extrude([[-2, 0.5], [-1.2, 0.9], [1.2, 0.9], [2, 0.5], [2.2, -0.6], [1.6, -1.0], [1.0, -0.4], [-1.0, -0.4], [-1.6, -1.0], [-2.2, -0.6]], 0.5, 'wire'), cyl(0.18, 0.18, 0.2, 8, {x: 1.1, y: 0.2, z: 0.35, rx: PI / 2}), cyl(0.18, 0.18, 0.2, 8, {x: 1.5, y: 0.5, z: 0.35, rx: PI / 2}), box(0.7, 0.2, 0.15, {x: -1.2, y: 0.25, z: 0.3}), box(0.2, 0.7, 0.15, {x: -1.2, y: 0.25, z: 0.3}));
const cartes = () => join(...[-2, -1, 0, 1, 2].map((i) => box(1.4, 2.1, 0.02, {rz: -i * 0.25, x: i * 0.35, y: -Math.abs(i) * 0.1, z: i * 0.05})));
const brique = () => join(box(3, 1.2, 1.5), ...[-1.05, -0.35, 0.35, 1.05].flatMap((x) => [-0.37, 0.37].map((z) => cyl(0.25, 0.25, 0.3, 10, {x, y: 0.75, z}))));
const canette = () => join(lathe([[0, -1.6], [0.7, -1.6], [0.8, -1.4], [0.8, 1.3], [0.62, 1.6], [0, 1.6]], 14));
const bouteille = () => lathe([[0, -2], [0.8, -2], [0.85, -1.8], [0.85, 0.3], [0.35, 1.2], [0.3, 1.9], [0.35, 2], [0, 2]], 12);
const tasse = () => join(lathe([[0, -1], [0.9, -1], [1.0, 1], [0, 1]], 14), torus(0.45, 0.08, 4, 10, {x: 1.15, rz: 0}));
const ampoule = () => join(lathe([[0, -2], [0.3, -2], [0.45, -1.6], [0.45, -1.1], [0.55, -0.7], [1.1, 0.3], [1.15, 0.9], [0.9, 1.5], [0.4, 1.8], [0, 1.85]], 12));
const sablier = () => join(lathe([[0, -1.8], [1.1, -1.8], [1.1, -1.6], [0.9, -1.2], [0.12, 0], [0.9, 1.2], [1.1, 1.6], [1.1, 1.8], [0, 1.8]], 12));
const diamant = () => lathe([[0, -1.4], [1.5, 0.2], [1.1, 0.7], [0, 0.7]], 8);
const couronne = () => join(lathe([[1.4, -0.6], [1.4, 0.2]], 16), ...Array.from({length: 8}, (_, i) => {
  const a = (i / 8) * PI * 2;
  return tf(wire(new THREE.ConeGeometry(0.25, 1.0, 4)), {x: Math.cos(a) * 1.4, z: Math.sin(a) * 1.4, y: 0.7});
}));
const roi = () => join(lathe([[0, -2], [0.95, -2], [0.95, -1.75], [0.65, -1.6], [0.45, -0.6], [0.4, 0.6], [0.7, 0.8], [0.55, 1.0], [0.6, 1.4], [0.3, 1.6], [0, 1.6]], 12), box(0.15, 0.7, 0.15, {y: 2.0}), box(0.5, 0.15, 0.15, {y: 2.05}));
const trophee = () => join(lathe([[0, -2], [0.9, -2], [0.9, -1.7], [0.25, -1.4], [0.2, -0.6], [0.9, 0], [1.1, 1.5], [0, 1.5]], 12), torus(0.45, 0.06, 4, 12, {x: -1.15, y: 0.8, ry: 0}), torus(0.45, 0.06, 4, 12, {x: 1.15, y: 0.8}));
const pieces = () => join(...[0, 1, 2, 3, 4, 5].map((i) => cyl(1, 1, 0.22, 16, {y: -1 + i * 0.24, x: Math.sin(i) * 0.08})), ...[0, 1, 2].map((i) => cyl(1, 1, 0.22, 16, {y: -1 + i * 0.24, x: 2.2})));
const billets = () => join(...[0, 1, 2, 3, 4, 5, 6].map((i) => join(box(3, 0.06, 1.4, {y: -0.8 + i * 0.12, ry: Math.sin(i * 2) * 0.08}), circle(0.35, 12, -0.8 + i * 0.12 + 0.031))), box(0.3, 0.9, 1.45));
const graphique = () => join(...[0, 1, 2, 3, 4, 5].map((i) => {
  const h = 0.4 + i * i * 0.13;
  return box(0.5, h, 0.5, {x: -1.8 + i * 0.72, y: -1.5 + h / 2});
}), poly([[-2.2, -1.5, 0], [2.4, -1.5, 0]]), poly([[-2.2, -1.5, 0], [-2.2, 2.5, 0]]));
const chute = () => join(...[0, 1, 2, 3, 4, 5].map((i) => {
  const h = 0.4 + (5 - i) * (5 - i) * 0.13;
  return box(0.5, h, 0.5, {x: -1.8 + i * 0.72, y: -1.5 + h / 2});
}), poly([[-2.2, -1.5, 0], [2.4, -1.5, 0]]));
const fleche = (bas = false) => tf(extrude([[-0.4, -2], [0.4, -2], [0.4, 0.6], [1.1, 0.6], [0, 2], [-1.1, 0.6], [-0.4, 0.6]], 0.5, 'wire'), {rz: bas ? PI : 0});
const escalier = () => join(...[0, 1, 2, 3, 4, 5].map((i) => box(0.7, 0.4 * (i + 1), 1.4, {x: -1.8 + i * 0.7, y: 0.2 * (i + 1) - 1.5})), perso({x: 1.7, y: 1.0, s: 0.5}));
const porte = () => join(box(1.6, 3, 0.2, {y: 0}), tf(box(1.4, 2.8, 0.06), {x: -0.7 + Math.cos(1.0) * 0.7, z: Math.sin(1.0) * 0.7, ry: -1.0}), perso({x: 0, z: 2.0, y: -1.4, s: 0.6}));
const cadenas = () => join(box(2, 1.6, 0.8, {y: -0.6}), tf(torus(0.65, 0.12, 6, 16, ), {y: 0.4}).filter((_, i) => true), cyl(0.15, 0.15, 0.1, 8, {y: -0.5, z: 0.42, rx: PI / 2}));
const cle = () => join(torus(0.6, 0.12, 6, 14, {x: -1.6}), box(2.6, 0.25, 0.2, {x: 0.3}), box(0.2, 0.5, 0.2, {x: 1.2, y: -0.3}), box(0.2, 0.4, 0.2, {x: 0.8, y: -0.25}));
const balance = () => join(cyl(0.08, 0.08, 3, 6, {y: 0}), box(3.6, 0.1, 0.1, {y: 1.4, rz: 0.12}), cyl(0.7, 0.2, 0.3, 10, {x: -1.7, y: 0.6}), cyl(0.7, 0.2, 0.3, 10, {x: 1.7, y: 0.2}), cyl(0.8, 0.8, 0.1, 10, {y: -1.5}));
const cible = () => join(...[0.4, 0.9, 1.4, 1.9].map((r) => tf(circle(r, 32), {rx: PI / 2})), poly([[2.5, 1.2, 1.5], [0, 0, 0]]), box(0.05, 0.05, 0.05));
const eclair = () => extrude([[0.2, 2.2], [-1.0, -0.1], [-0.1, -0.1], [-0.5, -2.2], [1.0, 0.4], [0.1, 0.4], [0.7, 2.2]], 0.4, 'wire');
const aspirateur = () => join(cyl(0.5, 0.5, 1.4, 12, {y: -0.6}), cyl(0.5, 0.2, 1.0, 12, {y: 0.6}), cyl(0.06, 0.06, 2.4, 6, {x: 0.6, y: 0.3, rz: -0.3}), box(1.2, 0.2, 0.5, {x: 1.1, y: -1.5}), ...[0, 1, 2, 3].map((i) => tf(circle(0.48 - i * 0.07, 14), {y: 0.3 + i * 0.25})));
const montre = () => join(torus(1, 0.18, 6, 24, {}), circle(0.85, 24).length ? tf(circle(0.8, 24), {rx: PI / 2}) : [], box(1.0, 1.4, 0.15, {y: 1.75}), box(1.0, 1.4, 0.15, {y: -1.75}), poly([[0, 0, 0.05], [0, 0.6, 0.05]]), poly([[0, 0, 0.05], [0.45, 0, 0.05]]));
const horloge = () => join(tf(circle(1.9, 40), {rx: PI / 2}), tf(circle(2.05, 40), {rx: PI / 2}), ...Array.from({length: 12}, (_, i) => {
  const a = (i / 12) * PI * 2;
  return poly([[Math.cos(a) * 1.6, Math.sin(a) * 1.6, 0], [Math.cos(a) * 1.85, Math.sin(a) * 1.85, 0]]);
}), poly([[0, 0, 0], [0, 1.3, 0]]), poly([[0, 0, 0], [0.9, -0.5, 0]]));
const tshirt = () => extrude([[-0.6, 1.6], [-1.6, 1.1], [-2.1, 0.2], [-1.4, -0.1], [-1.1, 0.5], [-1.1, -1.8], [1.1, -1.8], [1.1, 0.5], [1.4, -0.1], [2.1, 0.2], [1.6, 1.1], [0.6, 1.6], [0, 1.2]], 0.3, 'wire');
const chaussure = () => extrude([[-2.2, -0.5], [2.0, -0.5], [2.3, -0.2], [2.1, 0.2], [1.0, 0.5], [0.2, 1.1], [-0.4, 1.6], [-1.5, 1.6], [-1.6, 1.0], [-2.2, 0.6]], 1.1, 'wire');
const livre = () => join(box(2.2, 3, 0.15, {z: 0.4}), box(2.2, 3, 0.15, {z: -0.4}), box(0.15, 3, 0.9, {x: -1.1}), ...[0, 1, 2, 3, 4].map((i) => box(2.1, 2.9, 0.01, {z: -0.3 + i * 0.15})));
const atome = () => join(ico(0.45, 1), ...[0, 1, 2].map((i) => tf(circle(1.9, 48), {rx: PI / 2, sx: 1, sz: 0.4, ry: (i / 3) * PI, rz: 0.4})));
const globe = () => join(ico(1.7, 3), tf(circle(2.4, 48), {rx: 0.4}));
const vague = () => {
  const g = new THREE.PlaneGeometry(7, 4, 24, 10);
  g.rotateX(-PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, Math.sin(p.getX(i) * 1.6) * 0.35 + Math.cos(p.getZ(i) * 2) * 0.2);
  return wire(g);
};
const foule = () => {
  const r = rng(9);
  const s: Segs[] = [];
  for (let i = 0; i < 18; i++) s.push(perso({x: (i % 6) * 0.9 - 2.25 + r() * 0.2, z: Math.floor(i / 6) * -1.1 + 1, y: -1, s: 0.5}));
  return join(...s);
};
const solitude = () => join(perso({x: 0, y: -1.2, s: 0.8}), ...[0, 1, 2, 3, 4, 5].map((i) => perso({x: -2.4 + i * 0.95, z: -3.5, y: -1.2, s: 0.45})));
const duo = () => join(perso({x: -1.0, y: -1.5, s: 0.9}), perso({x: 1.0, y: -1.5, s: 0.9}));
const victoire = () => join(perso({y: -1.5, s: 1.1}, 'haut'), ...Array.from({length: 10}, (_, i) => {
  const a = (i / 10) * PI * 2;
  return poly([[Math.cos(a) * 2.2, Math.sin(a) * 2.2 + 0.5, 0], [Math.cos(a) * 2.8, Math.sin(a) * 2.8 + 0.5, 0]]);
}));
const eclats = () => {
  const r = rng(21);
  const s: Segs[] = [];
  for (let i = 0; i < 30; i++) s.push(tf(wire(new THREE.TetrahedronGeometry(0.15 + r() * 0.35)), {x: (r() - 0.5) * 5, y: (r() - 0.5) * 5, z: (r() - 0.5) * 3, rx: r() * 6, ry: r() * 6}));
  return join(...s);
};
const labyrinthe = () => {
  const r = rng(4);
  const s: Segs = [];
  const n = 8;
  for (let i = 0; i <= n; i++)
    for (let j = 0; j <= n; j++) {
      const x = -2 + (i / n) * 4, z = -2 + (j / n) * 4;
      if (r() < 0.5 && i < n) s.push(...box(0.5, 0.35, 0.03, {x: x + 0.25, z, y: 0}));
      else if (j < n) s.push(...box(0.03, 0.35, 0.5, {x, z: z + 0.25, y: 0}));
    }
  return s;
};
const ecran_chiffre = () => join(box(3.4, 2.2, 0.1), ...[0, 1, 2, 3, 4, 5, 6].map((i) => poly([[-1.5 + i * 0.5, -0.8 + Math.sin(i * 1.3) * 0.3 + i * 0.15, 0.06], [-1.0 + i * 0.5, -0.8 + Math.sin((i + 1) * 1.3) * 0.3 + (i + 1) * 0.15, 0.06]])));
const tete = () => {
  const g = new THREE.IcosahedronGeometry(1, 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    y *= 1.3;
    z *= 1.05;
    if (z > 0.6 && Math.abs(x) < 0.25 && y > -0.3 && y < 0.3) z += 0.25; // nez
    if (y < -0.5) x *= 0.8; // mâchoire
    p.setXYZ(i, x, y, z);
  }
  return join(wire(g), tf(wire(new THREE.CylinderGeometry(0.45, 0.6, 0.9, 8, 2)), {y: -1.6}));
};

export const VUE_DESSUS = new Set(['labyrinthe', 'vague', 'montagne', 'ville', 'billets', 'pieces']);

export const MOTIFS: Record<string, {desc: string; f: () => Segs}> = {
  globe: {desc: 'la Terre, le monde, l\'international', f: globe},
  adn: {desc: 'ADN, origines, ce qu\'on a dans le sang, héritage', f: adn},
  arbre: {desc: 'générations, racines, famille, croissance lente', f: arbre},
  reseau: {desc: 'réseau, internet, viralité, connexions', f: () => reseau()},
  atome: {desc: 'science, invention, énergie, technologie', f: atome},
  cerveau: {desc: 'idée, intelligence, mental, stratégie', f: cerveau},
  tete: {desc: 'une personne qui réfléchit, le fondateur, la pensée', f: tete},
  personnage: {desc: 'une personne seule, le fondateur', f: () => perso({y: -1.6, s: 1.4})},
  victoire: {desc: 'triomphe, réussite, bras levés', f: victoire},
  duo: {desc: 'deux personnes, associés, rivaux, frères', f: duo},
  foule: {desc: 'clients, public, foule, des millions de gens', f: foule},
  solitude: {desc: 'seul contre tous, isolement, rejet', f: solitude},
  coeur: {desc: 'passion, amour, fans', f: coeur},
  ville: {desc: 'ville, empire, expansion, siège social', f: ville},
  usine: {desc: 'usine, production, industrie', f: usine},
  maison: {desc: 'maison, garage, débuts modestes, foyer', f: maison},
  magasin: {desc: 'boutique, magasin, commerce', f: magasin},
  sac: {desc: 'shopping, achat, mode, vente', f: sac},
  telephone: {desc: 'smartphone, application, réseaux sociaux', f: telephone},
  ordinateur: {desc: 'ordinateur, logiciel, site web, start-up', f: ordinateur},
  appareil_photo: {desc: 'appareil photo, photographie, image', f: appareilPhoto},
  pneu: {desc: 'pneu, roue, route, automobile', f: pneu},
  voiture: {desc: 'voiture, sportive, automobile', f: voiture},
  tracteur: {desc: 'tracteur, agriculture, campagne', f: tracteur},
  avion: {desc: 'avion, voyage, décollage', f: avion},
  bateau: {desc: 'bateau, traversée, mer', f: bateau},
  vague: {desc: 'mer, eau, océan, vague, traversée', f: vague},
  fusee: {desc: 'décollage fulgurant, croissance explosive, ambition', f: fusee},
  manette: {desc: 'jeu vidéo, console', f: manette},
  cartes: {desc: 'cartes à jouer, pari, jeu de hasard', f: cartes},
  brique: {desc: 'brique de jeu, construction, jouet', f: brique},
  canette: {desc: 'canette, boisson énergisante, soda', f: canette},
  bouteille: {desc: 'bouteille, boisson, parfum', f: bouteille},
  tasse: {desc: 'café, tasse, pause, routine', f: tasse},
  ampoule: {desc: 'idée, eurêka, innovation', f: ampoule},
  engrenage: {desc: 'mécanique, système, machine, travail', f: () => engrenage()},
  aspirateur: {desc: 'aspirateur, cyclone, appareil ménager', f: aspirateur},
  montre: {desc: 'montre de luxe, précision, horlogerie', f: montre},
  horloge: {desc: 'temps qui passe, années, échéance, deadline', f: horloge},
  sablier: {desc: 'temps qui s\'écoule, urgence, patience', f: sablier},
  diamant: {desc: 'luxe, valeur, rareté, pression qui forge', f: diamant},
  couronne: {desc: 'roi, domination, leader du marché', f: couronne},
  roi: {desc: 'pièce d\'échecs roi, stratégie, coup gagnant', f: roi},
  trophee: {desc: 'victoire, récompense, numéro un', f: trophee},
  etoile: {desc: 'célébrité, star, excellence, étoile au guide', f: () => etoile()},
  pieces: {desc: 'argent, pièces, économies, bénéfices', f: pieces},
  billets: {desc: 'liasse de billets, fortune, milliards, levée de fonds', f: billets},
  graphique: {desc: 'croissance, ventes qui montent, succès', f: graphique},
  chute: {desc: 'déclin, ventes qui baissent, crise', f: chute},
  fleche_haut: {desc: 'montée, progrès, rebond', f: () => fleche(false)},
  fleche_bas: {desc: 'chute, faillite, effondrement', f: () => fleche(true)},
  escalier: {desc: 'progression, effort, étape par étape', f: escalier},
  porte: {desc: 'opportunité, nouveau départ, refus de porte', f: porte},
  cadenas: {desc: 'secret, verrou, bloqué, brevet', f: cadenas},
  cle: {desc: 'la clé, le secret de la réussite, solution', f: cle},
  balance: {desc: 'choix, justice, procès, peser le pour et le contre', f: balance},
  cible: {desc: 'objectif, viser, marché cible, précision', f: cible},
  eclair: {desc: 'énergie, choc, coup de génie, vitesse', f: eclair},
  eclats: {desc: 'explosion, échec, tout s\'effondre, rupture', f: eclats},
  montagne: {desc: 'obstacle, défi immense, sommet', f: montagne},
  labyrinthe: {desc: 'difficultés, chemin compliqué, chercher la sortie', f: labyrinthe},
  tshirt: {desc: 'vêtement, mode, textile', f: tshirt},
  chaussure: {desc: 'basket, chaussure, sport', f: chaussure},
  livre: {desc: 'livre, guide, savoir, histoire', f: livre},
  ecran_bourse: {desc: 'bourse, valeur de l\'entreprise, entrée en bourse', f: ecran_chiffre},
};

export const NOMS_MOTIFS = Object.keys(MOTIFS);

// Centre et met à l'échelle (le plus grand côté = taille), avec cache.
const cache = new Map<string, Float32Array>();
export const motif = (nom: string, taille = 4): Float32Array => {
  const k = nom;
  if (cache.has(k)) return cache.get(k)!;
  const s = (MOTIFS[nom] ?? MOTIFS.globe).f();
  let min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < s.length; i++) {
    const a = i % 3;
    if (s[i] < min[a]) min[a] = s[i];
    if (s[i] > max[a]) max[a] = s[i];
  }
  const c = min.map((m, a) => (m + max[a]) / 2);
  const sc = taille / Math.max(...max.map((m, a) => m - min[a]));
  const out = new Float32Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = (s[i] - c[i % 3]) * sc;
  cache.set(k, out);
  return out;
};
