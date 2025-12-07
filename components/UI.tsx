import React from 'react';
import { 
  Heart, 
  Atom, 
  Flower2, 
  User, 
  Sparkles, 
  Camera, 
  CameraOff,
  Settings2,
  Minimize2,
  Maximize2
} from 'lucide-react';
import { AppState, ShapeType } from '../types';

interface UIProps extends AppState {
  setAppState: React.Dispatch<React.SetStateAction<AppState>>;
}

const UI: React.FC<UIProps> = ({ 
  shape, 
  color, 
  particleCount, 
  particleSize, 
  noiseStrength, 
  isCameraEnabled,
  isCameraReady,
  setAppState 
}) => {
  const [isOpen, setIsOpen] = React.useState(true);

  const colors = [
    '#00ffff', // Cyan
    '#ff00ff', // Magenta
    '#ffff00', // Yellow
    '#ff4444', // Red
    '#44ff44', // Green
    '#ffffff', // White
    '#ff8800', // Orange
    '#8800ff', // Purple
  ];

  const updateState = (key: keyof AppState, value: any) => {
    setAppState(prev => ({ ...prev, [key]: value }));
  };

  const shapes = [
    { type: ShapeType.SPHERE, icon: Atom, label: 'Sphere' },
    { type: ShapeType.HEART, icon: Heart, label: 'Heart' },
    { type: ShapeType.FLOWER, icon: Flower2, label: 'Lotus' },
    { type: ShapeType.SATURN, icon: Settings2, label: 'Saturn' }, // Reusing settings icon for ringed planet
    { type: ShapeType.MEDITATE, icon: User, label: 'Zen' },
    { type: ShapeType.FIREWORKS, icon: Sparkles, label: 'Burst' },
  ];

  return (
    <div className={`absolute top-4 right-4 z-40 transition-all duration-300 ${isOpen ? 'w-80' : 'w-12'} flex flex-col items-end`}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="bg-zinc-800/80 hover:bg-zinc-700 text-white p-2 rounded-lg backdrop-blur-md shadow-lg border border-white/10 mb-2"
      >
        {isOpen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
      </button>

      {isOpen && (
        <div className="w-full bg-zinc-900/80 backdrop-blur-md p-5 rounded-xl shadow-2xl border border-white/10 text-sm text-gray-200 space-y-6">
          
          {/* Header */}
          <div className="flex justify-between items-center border-b border-white/10 pb-4">
            <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Zen Flow
            </h1>
            <div className={`w-2 h-2 rounded-full ${isCameraEnabled && isCameraReady ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
          </div>

          {/* Camera Toggle */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Input Mode</label>
            <button
              onClick={() => updateState('isCameraEnabled', !isCameraEnabled)}
              className={`w-full flex items-center justify-center gap-2 p-3 rounded-lg font-medium transition-colors ${
                isCameraEnabled 
                  ? 'bg-blue-600/20 text-blue-300 border border-blue-500/50 hover:bg-blue-600/30' 
                  : 'bg-zinc-800 text-gray-400 border border-white/5 hover:bg-zinc-700'
              }`}
            >
              {isCameraEnabled ? <Camera size={18} /> : <CameraOff size={18} />}
              {isCameraEnabled ? 'Camera Active' : 'Mouse Control'}
            </button>
            <p className="text-xs text-gray-500 italic">
              {isCameraEnabled 
                ? "Close hands to contract, open to expand. Move hands apart to scale." 
                : "Mouse X to spread, Mouse Y to open/close."}
            </p>
          </div>

          {/* Shapes */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Template</label>
            <div className="grid grid-cols-3 gap-2">
              {shapes.map((s) => (
                <button
                  key={s.type}
                  onClick={() => updateState('shape', s.type)}
                  className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-all ${
                    shape === s.type 
                      ? 'bg-white/10 text-white shadow-inner' 
                      : 'hover:bg-white/5 text-gray-500'
                  }`}
                >
                  <s.icon size={20} />
                  <span className="text-[10px]">{s.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Colors */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Color</label>
            <div className="flex flex-wrap gap-2">
              {colors.map((c) => (
                <button
                  key={c}
                  onClick={() => updateState('color', c)}
                  className={`w-6 h-6 rounded-full transition-transform hover:scale-110 ${color === c ? 'ring-2 ring-white scale-110' : ''}`}
                  style={{ backgroundColor: c, boxShadow: `0 0 10px ${c}40` }}
                />
              ))}
            </div>
          </div>

          {/* Sliders */}
          <div className="space-y-4 pt-2 border-t border-white/10">
            <div className="space-y-1">
              <div className="flex justify-between">
                <label className="text-xs text-gray-400">Particle Count</label>
                <span className="text-xs font-mono">{particleCount}</span>
              </div>
              <input
                type="range"
                min="1000"
                max="15000"
                step="1000"
                value={particleCount}
                onChange={(e) => updateState('particleCount', parseInt(e.target.value))}
                className="w-full h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between">
                <label className="text-xs text-gray-400">Size</label>
                <span className="text-xs font-mono">{particleSize.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="5.0"
                step="0.1"
                value={particleSize}
                onChange={(e) => updateState('particleSize', parseFloat(e.target.value))}
                className="w-full h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between">
                <label className="text-xs text-gray-400">Chaos / Noise</label>
                <span className="text-xs font-mono">{noiseStrength.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min="0"
                max="3.0"
                step="0.1"
                value={noiseStrength}
                onChange={(e) => updateState('noiseStrength', parseFloat(e.target.value))}
                className="w-full h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>
          </div>

        </div>
      )}
    </div>
  );
};

export default UI;