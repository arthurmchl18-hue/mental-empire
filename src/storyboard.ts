// Format d'un découpage plan par plan. L'agent script produira ce JSON.
export type Bg = 'floor' | 'particles' | 'tunnel' | 'rays';
export type Scene = 'house' | 'box' | 'coins' | 'chart' | 'stairs' | 'crowd' | 'door';

type Base = {duration: number; bg?: Bg};
export type Shot = Base &
  (
    | {type: 'word'; text: string}
    | {type: 'statement'; text: string; highlight?: string; scene?: Scene}
    | {type: 'spotlight'; text: string}
    | {type: 'grid'; title: string; caption?: string; red?: number}
    | {type: 'counter'; from: number; to: number; prefix?: string; suffix?: string; caption?: string}
    | {type: 'ring'; label: string; caption?: string}
    | {type: 'objet'; motif: string; rouge?: boolean}
  );

// Sous-titres : un mot à la fois, calé sur la voix (début en secondes).
export type Mot = {w: string; t: number; rouge?: boolean};

export type Storyboard = {title: string; fps: number; shots: Shot[]; audio?: string; segments?: [number, number][]; musique?: string; mots?: Mot[]};

export const totalFrames = (sb: Storyboard) =>
  sb.shots.reduce((acc, s) => acc + Math.max(1, Math.round(s.duration * sb.fps)), 0);
