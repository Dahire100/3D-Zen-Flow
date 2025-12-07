import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { GestureUpdateCallback } from '../types';

interface HandTrackerProps {
  onGestureUpdate: GestureUpdateCallback;
  isEnabled: boolean;
  onCameraReady: (ready: boolean) => void;
}

const HandTracker: React.FC<HandTrackerProps> = ({ onGestureUpdate, isEnabled, onCameraReady }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);
  const landmarkerRef = useRef<HandLandmarker | null>(null);
  const requestRef = useRef<number>();
  const lastVideoTimeRef = useRef<number>(-1);

  useEffect(() => {
    let mounted = true;

    const setupMediaPipe = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
        );
        
        if (!mounted) return;

        landmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 2
        });

        startCamera();
      } catch (err) {
        console.error(err);
        setError("Failed to load gesture model. Please check connection.");
      }
    };

    if (isEnabled) {
      setupMediaPipe();
    } else {
      stopCamera();
    }

    return () => {
      mounted = false;
      stopCamera();
      if (landmarkerRef.current) {
        landmarkerRef.current.close();
      }
    };
  }, [isEnabled]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: 640, 
          height: 480,
          facingMode: "user" 
        } 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.addEventListener('loadeddata', () => {
          onCameraReady(true);
          predictWebcam();
        });
      }
    } catch (err) {
      console.error(err);
      setError("Camera access denied. Using manual mode.");
      onCameraReady(false);
    }
  };

  const stopCamera = () => {
    if (requestRef.current) {
      cancelAnimationFrame(requestRef.current);
    }
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    onCameraReady(false);
  };

  const predictWebcam = () => {
    if (!landmarkerRef.current || !videoRef.current) return;

    let startTimeMs = performance.now();
    
    if (videoRef.current.currentTime !== lastVideoTimeRef.current) {
      lastVideoTimeRef.current = videoRef.current.currentTime;
      const detections = landmarkerRef.current.detectForVideo(videoRef.current, startTimeMs);
      
      processDetections(detections);
    }

    requestRef.current = requestAnimationFrame(predictWebcam);
  };

  const processDetections = (result: any) => {
    if (!result.landmarks || result.landmarks.length === 0) {
      onGestureUpdate({
        isOpen: true,
        openness: 0.5,
        distance: 0.5,
        centerX: 0,
        centerY: 0,
        isPresent: false,
        triggerExplosion: false
      });
      return;
    }

    // Calculate openness (Average distance of finger tips to wrist)
    let totalOpenness = 0;
    const landmarks = result.landmarks;
    
    landmarks.forEach((hand: any[]) => {
      const wrist = hand[0];
      // Tips: 4 (Thumb), 8 (Index), 12 (Middle), 16 (Ring), 20 (Pinky)
      const tips = [4, 8, 12, 16, 20];
      let handOpenness = 0;
      
      tips.forEach(idx => {
        const tip = hand[idx];
        const dist = Math.sqrt(
          Math.pow(tip.x - wrist.x, 2) + 
          Math.pow(tip.y - wrist.y, 2)
        );
        handOpenness += dist;
      });
      // Normalize roughly: 0.2 is a fist, 0.5+ is open
      totalOpenness += handOpenness;
    });

    const avgOpenness = totalOpenness / landmarks.length;
    // Map raw openness (approx 0.15 to 0.4) to 0-1 range
    const normalizedOpenness = Math.min(Math.max((avgOpenness - 0.15) * 3.5, 0), 1);

    // Calculate distance between hands if 2 hands present
    let handDistance = 0.5;
    let cx = 0;
    let cy = 0;

    if (landmarks.length === 2) {
      const h1 = landmarks[0][0]; // Wrist 1
      const h2 = landmarks[1][0]; // Wrist 2
      handDistance = Math.sqrt(Math.pow(h1.x - h2.x, 2) + Math.pow(h1.y - h2.y, 2));
      // Normalize distance (screen width is 1.0)
      handDistance = Math.min(Math.max(handDistance, 0.1), 0.9);
      
      cx = (h1.x + h2.x) / 2;
      cy = (h1.y + h2.y) / 2;
    } else {
       cx = landmarks[0][0].x;
       cy = landmarks[0][0].y;
    }

    // Detect fast opening for explosion
    // In a real app we'd track velocity, here we check threshold
    const triggerExplosion = normalizedOpenness > 0.8;

    onGestureUpdate({
      isOpen: normalizedOpenness > 0.4,
      openness: normalizedOpenness,
      distance: handDistance,
      centerX: (cx - 0.5) * 2, // -1 to 1
      centerY: -(cy - 0.5) * 2, // -1 to 1 (inverted Y)
      isPresent: true,
      triggerExplosion
    });
  };

  return (
    <div className="fixed bottom-4 left-4 z-50 overflow-hidden rounded-lg shadow-lg border border-white/20 bg-black/50 pointer-events-none">
       {/* Hidden video element used for processing */}
       <video 
         ref={videoRef} 
         autoPlay 
         playsInline 
         muted
         className={`w-32 h-24 object-cover transform scale-x-[-1] transition-opacity duration-500 ${isEnabled && !error ? 'opacity-50' : 'opacity-0'}`}
       />
       {error && (
         <div className="absolute inset-0 flex items-center justify-center bg-red-900/80 p-2 text-xs text-center text-white font-bold">
           {error}
         </div>
       )}
    </div>
  );
};

export default HandTracker;