import * as THREE from 'three';
import { ShapeType } from '../types';

export const generateShapePositions = (type: ShapeType, count: number): Float32Array => {
  const positions = new Float32Array(count * 3);
  const tempVec = new THREE.Vector3();

  for (let i = 0; i < count; i++) {
    const idx = i * 3;
    let x = 0, y = 0, z = 0;

    switch (type) {
      case ShapeType.SPHERE:
      case ShapeType.FIREWORKS: // Base shape for fireworks is a sphere
        const r = Math.cbrt(Math.random()) * 4;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        x = r * Math.sin(phi) * Math.cos(theta);
        y = r * Math.sin(phi) * Math.sin(theta);
        z = r * Math.cos(phi);
        break;

      case ShapeType.HEART:
        // Parametric heart
        const t = Math.random() * Math.PI * 2;
        const u = Math.random() * 2 * Math.PI; // Random spread inside
        // Simple 3D heart approximation
        const hScale = 0.25;
        // x = 16sin^3(t)
        // y = 13cos(t) - 5cos(2t) - 2cos(3t) - cos(4t)
        const heartX = 16 * Math.pow(Math.sin(t), 3);
        const heartY = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        // Add thickness via Z
        const zThickness = (Math.random() - 0.5) * 4;
        
        x = heartX * hScale + (Math.random() - 0.5);
        y = heartY * hScale + (Math.random() - 0.5);
        z = zThickness;
        break;

      case ShapeType.SATURN:
        const isRing = Math.random() > 0.4;
        if (isRing) {
          // Ring
          const innerR = 3;
          const outerR = 6;
          const rad = innerR + Math.random() * (outerR - innerR);
          const ang = Math.random() * Math.PI * 2;
          x = rad * Math.cos(ang);
          z = rad * Math.sin(ang);
          y = (Math.random() - 0.5) * 0.2; // Thin disk
          // Tilt
          const tilt = 0.4;
          const ty = y * Math.cos(tilt) - z * Math.sin(tilt);
          const tz = y * Math.sin(tilt) + z * Math.cos(tilt);
          y = ty;
          z = tz;
        } else {
          // Planet body
          const pr = 2.5;
          const pTheta = Math.random() * Math.PI * 2;
          const pPhi = Math.acos(2 * Math.random() - 1);
          const rad = Math.cbrt(Math.random()) * pr;
          x = rad * Math.sin(pPhi) * Math.cos(pTheta);
          y = rad * Math.sin(pPhi) * Math.sin(pTheta);
          z = rad * Math.cos(pPhi);
        }
        break;

      case ShapeType.FLOWER:
        const petalCount = 6;
        const fRad = Math.random() * 4;
        const fAng = Math.random() * Math.PI * 2;
        // Flower petal equation (polar) r = cos(k * theta)
        const shapeR = Math.abs(Math.cos((petalCount / 2) * fAng)) * 3 + 1;
        const finalR = Math.random() * shapeR;
        
        x = finalR * Math.cos(fAng);
        y = finalR * Math.sin(fAng);
        z = (Math.random() - 0.5) * 1.5 + (finalR * 0.2); // Cup shape
        break;

      case ShapeType.MEDITATE:
        // Constructive geometry for a simple sitting figure
        const part = Math.random();
        if (part < 0.2) {
          // Head
          const hr = 1.0;
          const hTheta = Math.random() * Math.PI * 2;
          const hPhi = Math.acos(2 * Math.random() - 1);
          const rad = Math.cbrt(Math.random()) * hr;
          x = rad * Math.sin(hPhi) * Math.cos(hTheta);
          y = rad * Math.sin(hPhi) * Math.sin(hTheta) + 2.5;
          z = rad * Math.cos(hPhi);
        } else if (part < 0.6) {
          // Body (Capsule/Oval)
          const br = 1.5;
          const bTheta = Math.random() * Math.PI * 2;
          const bPhi = Math.acos(2 * Math.random() - 1);
          const rad = Math.cbrt(Math.random()) * br;
          x = rad * Math.sin(bPhi) * Math.cos(bTheta) * 0.8;
          y = rad * Math.sin(bPhi) * Math.sin(bTheta) * 1.2;
          z = rad * Math.cos(bPhi) * 0.6;
        } else {
          // Legs/Base (Torus segment approximation)
          const lr = 2.5; // major radius
          const tube = 0.8; // minor radius
          const lAng = Math.PI + (Math.random() * Math.PI); // Half circle
          const tAng = Math.random() * Math.PI * 2;
          
          // Torus math
          x = (lr + tube * Math.cos(tAng)) * Math.cos(lAng);
          y = tube * Math.sin(tAng) - 1.5;
          z = (lr + tube * Math.cos(tAng)) * Math.sin(lAng) * 0.5; // Flattened depth
        }
        break;
    }

    positions[idx] = x;
    positions[idx + 1] = y;
    positions[idx + 2] = z;
  }

  return positions;
};