// Aperçu de la bibliothèque : une image par motif (rendu en séquence d'images).
import React from 'react';
import {AbsoluteFill, Freeze, useCurrentFrame} from 'remotion';
import {Objet3D} from './Objet3D';
import {NOMS_MOTIFS} from './three/motifs';
import {FONT, FontFace} from './ui';

export const Planche: React.FC = () => {
  const f = useCurrentFrame();
  const nom = NOMS_MOTIFS[f % NOMS_MOTIFS.length];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <FontFace />
      <Freeze frame={40}>
        <Objet3D key={nom} nom={nom} seed={f} frames={60} />
      </Freeze>
      <div style={{position: 'absolute', bottom: 120, width: '100%', textAlign: 'center', color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: 90}}>{nom}</div>
    </AbsoluteFill>
  );
};
