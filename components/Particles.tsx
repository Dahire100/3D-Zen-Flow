import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AppState, GestureData, ShapeType } from '../types';
import { generateShapePositions } from '../utils/geometry';

interface ParticlesProps extends AppState {
  gestureData: React.MutableRefObject<GestureData>;
  mousePosition: React.MutableRefObject<{ x: number; y: number }>;
}

const vertexShader = `
  attribute float size;
  attribute vec3 color;
  varying vec3 vColor;
  
  void main() {
    vColor = color;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = size * (300.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = `
  varying vec3 vColor;
  
  void main() {
    // Circular particle
    float r = distance(gl_PointCoord, vec2(0.5, 0.5));
    if (r > 0.5) discard;
    
    // Soft edge
    float glow = 1.0 - (r * 2.0);
    glow = pow(glow, 1.5);
    
    gl_FragColor = vec4(vColor, glow);
  }
`;

const Particles: React.FC<ParticlesProps> = ({ 
  shape, 
  color, 
  particleCount, 
  particleSize, 
  noiseStrength, 
  gestureData,
  mousePosition,
  isCameraEnabled
}) => {
  const pointsRef = useRef<THREE.Points>(null);
  const targetPositionsRef = useRef<Float32Array>(new Float32Array(0));
  const currentPositionsRef = useRef<Float32Array>(new Float32Array(0));
  const velocitiesRef = useRef<Float32Array>(new Float32Array(0));
  const colorsRef = useRef<Float32Array>(new Float32Array(0));
  const sizesRef = useRef<Float32Array>(new Float32Array(0));

  // Initialize particles
  useMemo(() => {
    const count = particleCount;
    targetPositionsRef.current = generateShapePositions(shape, count);
    
    // If resizing, we need to reset arrays
    if (currentPositionsRef.current.length !== count * 3) {
      currentPositionsRef.current = new Float32Array(count * 3);
      velocitiesRef.current = new Float32Array(count * 3);
      colorsRef.current = new Float32Array(count * 3);
      sizesRef.current = new Float32Array(count);
      
      // Start randomly
      for (let i = 0; i < count * 3; i++) {
        currentPositionsRef.current[i] = (Math.random() - 0.5) * 10;
        velocitiesRef.current[i] = 0;
      }
    }
  }, [particleCount, shape]);

  // Update colors when prop changes
  useEffect(() => {
    const c = new THREE.Color(color);
    const arr = colorsRef.current;
    for (let i = 0; i < particleCount; i++) {
      // Add slight variation
      const variance = (Math.random() - 0.5) * 0.2;
      arr[i * 3] = Math.max(0, Math.min(1, c.r + variance));
      arr[i * 3 + 1] = Math.max(0, Math.min(1, c.g + variance));
      arr[i * 3 + 2] = Math.max(0, Math.min(1, c.b + variance));
    }
    if (pointsRef.current) pointsRef.current.geometry.attributes.color.needsUpdate = true;
  }, [color, particleCount]);

  // Animation Loop
  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    
    const count = particleCount;
    const positions = pointsRef.current.geometry.attributes.position.array as Float32Array;
    const targets = targetPositionsRef.current;
    const vels = velocitiesRef.current;
    
    // Inputs
    const gesture = gestureData.current;
    const mouse = mousePosition.current;
    
    // Determine control factors
    let openness = 0.5;
    let spread = 1.0;
    let interactX = 0;
    let interactY = 0;

    if (isCameraEnabled && gesture.isPresent) {
      openness = gesture.openness; // 0 (closed) to 1 (open)
      // Map hand distance to global spread (0.5 to 2.0)
      spread = 0.5 + (gesture.distance * 2.5);
      interactX = gesture.centerX * 5;
      interactY = gesture.centerY * 3;
    } else {
      // Mouse fallback
      // Mouse X controls spread, Mouse Y controls openness/chaos
      interactX = (mouse.x * 10);
      interactY = (mouse.y * 5);
      spread = 1.0 + Math.abs(mouse.x);
      openness = 0.5 + (mouse.y * 0.5);
    }

    // Physics parameters
    const baseSpeed = 3.0 * delta;
    const friction = 0.92;
    // Closed hands (openness 0) = high attraction (tight). Open hands = loose.
    const attraction = 0.5 + (1.0 - openness) * 2.0; 
    const noiseAmp = noiseStrength * (openness + 0.2);
    
    // Fireworks special logic
    const isExploding = shape === ShapeType.FIREWORKS && gesture.triggerExplosion;

    for (let i = 0; i < count; i++) {
      const idx = i * 3;
      
      // 1. Calculate Target Force
      let tx = targets[idx] * spread;
      let ty = targets[idx + 1] * spread;
      let tz = targets[idx + 2] * spread;

      // Add center interaction offset
      // tx += interactX * 0.5;
      // ty += interactY * 0.5;

      // Current pos
      const px = positions[idx];
      const py = positions[idx + 1];
      const pz = positions[idx + 2];

      // 2. Apply Forces
      // Attraction to shape target
      let fx = (tx - px) * attraction;
      let fy = (ty - py) * attraction;
      let fz = (tz - pz) * attraction;

      // Noise / Browninan motion
      fx += (Math.random() - 0.5) * noiseAmp;
      fy += (Math.random() - 0.5) * noiseAmp;
      fz += (Math.random() - 0.5) * noiseAmp;

      // Mouse/Hand Repulsion (if very close)
      // We simulate a repulsor at interactX, interactY, 0
      const dx = px - interactX;
      const dy = py - interactY;
      const distSq = dx*dx + dy*dy + pz*pz; // include z for 3d feel
      
      if (distSq < 4.0 && openness > 0.6) {
        const force = (4.0 - distSq) * 5.0;
        fx += (dx / Math.sqrt(distSq)) * force;
        fy += (dy / Math.sqrt(distSq)) * force;
        fz += (pz / Math.sqrt(distSq)) * force;
      }

      // Explosion trigger
      if (isExploding) {
        fx += (Math.random() - 0.5) * 50;
        fy += (Math.random() - 0.5) * 50;
        fz += (Math.random() - 0.5) * 50;
      }

      // 3. Integrate
      vels[idx] += fx * baseSpeed;
      vels[idx + 1] += fy * baseSpeed;
      vels[idx + 2] += fz * baseSpeed;

      vels[idx] *= friction;
      vels[idx + 1] *= friction;
      vels[idx + 2] *= friction;

      positions[idx] += vels[idx];
      positions[idx + 1] += vels[idx + 1];
      positions[idx + 2] += vels[idx + 2];

      // Update Size (pulse based on velocity)
      const velMag = Math.sqrt(vels[idx]**2 + vels[idx+1]**2 + vels[idx+2]**2);
      sizesRef.current[i] = particleSize * (0.8 + velMag * 2.0);
    }

    pointsRef.current.geometry.attributes.position.needsUpdate = true;
    pointsRef.current.geometry.attributes.size.needsUpdate = true;
    
    // Subtle rotation of whole system
    pointsRef.current.rotation.y += 0.001;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particleCount}
          array={currentPositionsRef.current}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={particleCount}
          array={colorsRef.current}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-size"
          count={particleCount}
          array={sizesRef.current}
          itemSize={1}
        />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent={true}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

export default Particles;