// Balise <primitive> de react-three-fiber (types React 19 installés).
import 'react';
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      primitive: {object: unknown; position?: [number, number, number]};
    }
  }
}
