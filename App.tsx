import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import Particles from './components/Particles';
import HandTracker from './components/HandTracker';
import UI from './components/UI';
import { AppState, ShapeType, GestureData } from './types';

const App: React.FC = () => {
  // Application State
  const [appState, setAppState] = useState<AppState>({
    shape: ShapeType.HEART,
    color: '#00ffff',
    particleCount: 5000,
    particleSize: 1.5,
    noiseStrength: 0.5,
    isCameraEnabled: false,
    isCameraReady: false,
  });

  // Mutable refs for high-frequency updates (avoid React re-renders)
  const gestureDataRef = useRef<GestureData>({
    isOpen: true,
    openness: 0.5,
    distance: 0.5,
    centerX: 0,
    centerY: 0,
    isPresent: false,
    triggerExplosion: false
  });

  const mousePositionRef = useRef({ x: 0, y: 0 });

  // Update gesture data from HandTracker
  const handleGestureUpdate = useCallback((data: GestureData) => {
    gestureDataRef.current = data;
  }, []);

  // Handle manual mouse fallback
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Normalize -1 to 1
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = -(e.clientY / window.innerHeight) * 2 + 1;
      mousePositionRef.current = { x, y };
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Handle Camera Ready State
  const handleCameraReady = (ready: boolean) => {
    setAppState(prev => ({ ...prev, isCameraReady: ready }));
  };

  return (
    <div className="relative w-full h-full bg-black">
      {/* 3D Scene */}
      <Canvas
        camera={{ position: [0, 0, 15], fov: 60 }}
        dpr={[1, 2]} // Handle high DPI screens
        gl={{ antialias: false, alpha: false }}
      >
        <color attach="background" args={['#050505']} />
        
        <Particles 
          {...appState}
          gestureData={gestureDataRef}
          mousePosition={mousePositionRef}
        />
        
        {/* Helper controls for mouse navigation when manual */}
        <OrbitControls 
          enableZoom={true} 
          enablePan={false} 
          enableRotate={true}
          autoRotate={!appState.isCameraEnabled}
          autoRotateSpeed={0.5}
          maxDistance={30}
          minDistance={5}
        />
      </Canvas>

      {/* Logic Layer */}
      <HandTracker 
        isEnabled={appState.isCameraEnabled} 
        onGestureUpdate={handleGestureUpdate}
        onCameraReady={handleCameraReady}
      />

      {/* UI Overlay */}
      <UI 
        {...appState} 
        setAppState={setAppState} 
      />
    </div>
  );
};

export default App;