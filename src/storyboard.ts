// Format d'un découpage plan par plan. L'agent script produira ce JSON.
export type Shot =
  | {type: 'word'; text: string; duration: number}
  | {type: 'statement'; text: string; highlight?: string; duration: number}
  | {type: 'spotlight'; text: string; duration: number}
  | {type: 'grid'; title: string; caption?: string; red?: number; duration: number}
  | {type: 'counter'; from: number; to: number; prefix?: string; suffix?: string; caption?: string; duration: number}
  | {type: 'ring'; label: string; caption?: string; duration: number};

export type Storyboard = {title: string; fps: number; shots: Shot[]};

export const totalFrames = (sb: Storyboard) =>
  sb.shots.reduce((acc, s) => acc + Math.round(s.duration * sb.fps), 0);
