export enum ShapeType {
  SPHERE = 'SPHERE',
  HEART = 'HEART',
  SATURN = 'SATURN',
  FLOWER = 'FLOWER',
  MEDITATE = 'MEDITATE',
  FIREWORKS = 'FIREWORKS',
}

export interface AppState {
  shape: ShapeType;
  color: string;
  particleCount: number;
  particleSize: number;
  noiseStrength: number;
  isCameraEnabled: boolean;
  isCameraReady: boolean;
}

export interface GestureData {
  isOpen: boolean; // Are hands open vs closed/fist
  openness: number; // 0.0 (closed) to 1.0 (fully spread)
  distance: number; // Distance between hands (normalized 0-1)
  centerX: number; // Normalized center X of interaction
  centerY: number; // Normalized center Y of interaction
  isPresent: boolean; // Are hands detected
  triggerExplosion: boolean; // Rapid opening detected
}

export type GestureUpdateCallback = (data: GestureData) => void;