// Plan « objet » : un motif 3D en fil de fer, blanc lumineux sur noir, qui se dessine,
// tourne lentement et se rapproche. Un champ d'étoiles dérive derrière.
import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {LineSegments2} from 'three/examples/jsm/lines/LineSegments2.js';
import {LineSegmentsGeometry} from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import {LineMaterial} from 'three/examples/jsm/lines/LineMaterial.js';
import {motif, VUE_DESSUS} from './three/motifs';
import {rng} from './three/geo';

const W = 1080;
const H = 1920;

const Etoiles: React.FC<{seed: number}> = ({seed}) => {
  const frame = useCurrentFrame();
  const pts = useMemo(() => {
    const r = rng(seed * 97 + 13);
    const a = new Float32Array(700 * 3);
    for (let i = 0; i < a.length; i += 3) {
      a[i] = (r() - 0.5) * 30;
      a[i + 1] = (r() - 0.5) * 40;
      a[i + 2] = -r() * 25 - 2;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(a, 3));
    return new THREE.Points(g, new THREE.PointsMaterial({color: 0xffffff, size: 0.06, transparent: true, opacity: 0.55, sizeAttenuation: true}));
  }, [seed]);
  pts.rotation.z = frame * 0.0015;
  pts.position.z = frame * 0.02;
  return <primitive object={pts} />;
};

export const Objet3D: React.FC<{nom: string; rouge?: boolean; seed: number; frames: number}> = ({nom, rouge, seed, frames}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // Halo dessiné dans la scène 3D (un filtre CSS sur le canevas fait sauter des images au rendu) :
  // la même ligne en trois épaisseurs, de plus en plus transparentes.
  const {obj, geo, mats, n} = useMemo(() => {
    const seg = motif(nom, 3.1);
    const geo = new LineSegmentsGeometry();
    geo.setPositions(seg);
    const couleur = rouge ? 0xff2a3a : 0xffffff;
    const couches: [number, number][] = [[14, 0.06], [7, 0.16], [3.2, 1]];
    const obj = new THREE.Group();
    const mats = couches.map(([w, o]) => {
      const m = new LineMaterial({color: couleur, linewidth: w, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false});
      m.resolution.set(W, H);
      obj.add(new LineSegments2(geo, m));
      return {m, o};
    });
    return {obj, geo, mats, n: seg.length / 6};
  }, [nom, rouge]);

  // Le motif se dessine segment par segment sur ~0,6 s, puis vit.
  const dessin = interpolate(frame, [0, Math.min(18, frames * 0.5)], [0.08, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.quad)});
  geo.instanceCount = Math.max(1, Math.floor(n * dessin));
  const s = spring({frame, fps, config: {damping: 16, stiffness: 120}});
  const sens = seed % 2 ? 1 : -1;
  obj.scale.setScalar(interpolate(s, [0, 1], [0.7, 1]));
  // Toujours presque de face (les objets plats restent lisibles), en lente rotation.
  obj.rotation.set((VUE_DESSUS.has(nom) ? 0.55 : 0.12) + Math.sin(seed) * 0.06, sens * (-0.45 + frame * 0.011), 0);
  const fondu = interpolate(frame, [0, 4], [0.3, 1], {extrapolateRight: 'clamp'});
  for (const {m, o} of mats) m.opacity = o * fondu;
  const camZ = interpolate(frame, [0, frames], [8.6, 7.4]);

  return (
    <AbsoluteFill>
      <ThreeCanvas width={W} height={H} camera={{fov: 40, position: [0, -0.6, camZ]}} gl={{antialias: true, preserveDrawingBuffer: true}}>
        <Etoiles seed={seed} />
        <primitive object={obj} position={[0, 0.75, 0]} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
