// Outils pour fabriquer des objets « fil de fer » : chaque motif est une liste de
// segments (x1,y1,z1,x2,y2,z2) qu'on dessine en lignes épaisses lumineuses.
import * as THREE from 'three';

export type Segs = number[];

// Arêtes d'une géométrie triangulée (aspect « low poly » : tous les triangles visibles).
export const wire = (g: THREE.BufferGeometry): Segs => {
  const w = new THREE.WireframeGeometry(g);
  return Array.from(w.attributes.position.array as Float32Array);
};
// Arêtes vives seulement (aspect plus propre, pour les objets manufacturés).
export const edges = (g: THREE.BufferGeometry, angle = 20): Segs => {
  const e = new THREE.EdgesGeometry(g, angle);
  return Array.from(e.attributes.position.array as Float32Array);
};

const m4 = new THREE.Matrix4();
const v = new THREE.Vector3();
export const tf = (s: Segs, {x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s: sc = 1, sx = 1, sy = 1, sz = 1} = {}): Segs => {
  m4.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sc * sx, sc * sy, sc * sz));
  const out: Segs = new Array(s.length);
  for (let i = 0; i < s.length; i += 3) {
    v.set(s[i], s[i + 1], s[i + 2]).applyMatrix4(m4);
    out[i] = v.x;
    out[i + 1] = v.y;
    out[i + 2] = v.z;
  }
  return out;
};
export const join = (...l: Segs[]): Segs => ([] as number[]).concat(...l);

// Révolution d'un profil [rayon, hauteur] autour de l'axe vertical.
export const lathe = (pts: [number, number][], seg = 10, mode: 'wire' | 'edges' = 'wire') => {
  const g = new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), seg);
  return mode === 'wire' ? wire(g) : edges(g, 5);
};
// Forme 2D extrudée.
export const extrude = (pts: [number, number][], depth = 0.3, mode: 'wire' | 'edges' = 'edges') => {
  const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(sh, {depth, bevelEnabled: false});
  g.translate(0, 0, -depth / 2);
  return mode === 'wire' ? wire(g) : edges(g, 10);
};
// Polyligne → segments.
export const poly = (pts: [number, number, number][], closed = false): Segs => {
  const s: Segs = [];
  for (let i = 0; i < pts.length - 1 + (closed ? 1 : 0); i++) s.push(...pts[i], ...pts[(i + 1) % pts.length]);
  return s;
};
export const circle = (r: number, n = 32, y = 0): Segs =>
  poly(Array.from({length: n}, (_, i) => [Math.cos((i / n) * Math.PI * 2) * r, y, Math.sin((i / n) * Math.PI * 2) * r] as [number, number, number]), true);
export const box = (w: number, h: number, d: number, o = {}) => tf(edges(new THREE.BoxGeometry(w, h, d)), o);
export const cyl = (rt: number, rb: number, h: number, n = 10, o = {}) => tf(edges(new THREE.CylinderGeometry(rt, rb, h, n), 1), o);
export const ico = (r: number, d = 1, o = {}) => tf(wire(new THREE.IcosahedronGeometry(r, d)), o);
export const torus = (r: number, t: number, a = 8, b = 16, o = {}) => tf(wire(new THREE.TorusGeometry(r, t, a, b)), o);

// Générateur pseudo-aléatoire déterministe (le rendu doit être identique à chaque image).
export const rng = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};
