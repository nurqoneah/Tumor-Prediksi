'use client';

import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { Suspense } from 'react';
import { BreastModel, FemaleTorso, TumorMarker } from './breast-model';
import { useLanguage } from '@/lib/i18n';

type BreastMode = 'left' | 'right' | 'both';

interface BreastSceneProps {
  breastMode: BreastMode;
  showTumor: boolean;
  tumorPosition: [number, number, number];
  scenarioName?: string;
}

const LEFT_POS: [number, number, number] = [-0.9, 0.2, 0];
const RIGHT_POS: [number, number, number] = [0.9, 0.2, 0];

// Breasts point slightly outward, following the curve of the chest
const OUTWARD_ANGLE = 0.18;

// Breast size relative to the torso (tumor markers scale with it)
const BREAST_SCALE = 0.85;

// Scenario depths were tuned for the old hemisphere; pull markers back so
// they sit inside the reshaped breast tissue.
const DEPTH_SCALE = 0.75;

// Tumor positions ON the breast surface
// Q1: Kanan, Q2: Atas, Q3: Kiri, Q4: Bawah
const QUADRANT_POSITIONS: Record<string, [number, number, number]> = {
  'kuadran_I': [0.35, 0, 0.5],     // Kanan
  'kuadran_II': [0, 0.35, 0.5],    // Atas
  'kuadran_III': [-0.35, 0, 0.5],  // Kiri
  'kuadran_IV': [0, -0.35, 0.5],   // Bawah
  'dengan_tumor': [0, 0, 0.67],    // Center (Moved from 0.55 to 0.67 for outer visibility)
  'kuadran_I_II': [0.25, 0.25, 0.62],    // Kanan Atas
  'kuadran_I_III': [0, 0, 0.62],         // Kanan & Kiri (tengah/seimbang)
  'kuadran_I_IV': [0.25, -0.25, 0.62],   // Kanan Bawah
  'kuadran_II_III': [-0.25, 0.25, 0.62],  // Kiri Atas
  'kuadran_II_IV': [0, 0, 0.62],         // Atas & Bawah (tengah/seimbang)
  'kuadran_III_IV': [-0.25, -0.25, 0.62] // Kiri Bawah
};

export default function BreastScene({ breastMode, showTumor, tumorPosition, scenarioName }: BreastSceneProps) {
  const { t } = useLanguage();
  const showLeft = breastMode === 'left' || breastMode === 'both';
  const showRight = breastMode === 'right' || breastMode === 'both';

  const getTumorPosList = (breastPos: [number, number, number]): { position: [number, number, number]; color?: string }[] => {
    if (!scenarioName) {
      return [{
        position: [
          breastPos[0] + tumorPosition[0] * 0.35,
          breastPos[1] + tumorPosition[1] * 0.35,
          0.5 + tumorPosition[2] * 0.15
        ]
      }];
    }

    // Hardcode double-tumor scenarios to map exact multi-quadrant coordinates and colors
    if (scenarioName === 'kuadran_I_II') {
      return [
        { position: [breastPos[0] + 0.35, breastPos[1], 0.5], color: '#ff6b6b' }, // Kuadran I - Red
        { position: [breastPos[0], breastPos[1] + 0.35, 0.5], color: '#ffd93d' } // Kuadran II - Yellow
      ];
    }
    if (scenarioName === 'kuadran_I_III') {
      return [
        { position: [breastPos[0] + 0.35, breastPos[1], 0.5], color: '#ff6b6b' }, // Kuadran I - Red
        { position: [breastPos[0] - 0.35, breastPos[1], 0.5], color: '#6bcb77' } // Kuadran III - Green
      ];
    }
    if (scenarioName === 'kuadran_I_IV') {
      return [
        { position: [breastPos[0] + 0.35, breastPos[1], 0.5], color: '#ff6b6b' }, // Kuadran I - Red
        { position: [breastPos[0], breastPos[1] - 0.35, 0.5], color: '#4d96ff' } // Kuadran IV - Blue
      ];
    }
    if (scenarioName === 'kuadran_II_III') {
      return [
        { position: [breastPos[0], breastPos[1] + 0.35, 0.5], color: '#ffd93d' }, // Kuadran II - Yellow
        { position: [breastPos[0] - 0.35, breastPos[1], 0.5], color: '#6bcb77' } // Kuadran III - Green
      ];
    }
    if (scenarioName === 'kuadran_II_IV') {
      return [
        { position: [breastPos[0], breastPos[1] + 0.35, 0.5], color: '#ffd93d' }, // Kuadran II - Yellow
        { position: [breastPos[0], breastPos[1] - 0.35, 0.5], color: '#4d96ff' } // Kuadran IV - Blue
      ];
    }
    if (scenarioName === 'kuadran_III_IV') {
      return [
        { position: [breastPos[0] - 0.35, breastPos[1], 0.5], color: '#6bcb77' }, // Kuadran III - Green
        { position: [breastPos[0], breastPos[1] - 0.35, 0.5], color: '#4d96ff' } // Kuadran IV - Blue
      ];
    }

    if (QUADRANT_POSITIONS[scenarioName]) {
      const [qx, qy, qz] = QUADRANT_POSITIONS[scenarioName];
      return [{ position: [breastPos[0] + qx, breastPos[1] + qy, qz] }];
    }

    return [{
      position: [
        breastPos[0] + tumorPosition[0] * 0.35,
        breastPos[1] + tumorPosition[1] * 0.35,
        0.5 + tumorPosition[2] * 0.15
      ]
    }];
  };

  return (
    <div className="relative w-full h-full min-h-[500px] rounded-xl overflow-hidden bg-gradient-to-b from-slate-100 to-slate-200">
      {/* Legend HTML Overlay */}
      <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-white/95 backdrop-blur-sm shadow-sm rounded-full px-4 py-1.5 flex items-center justify-center gap-4 z-10 border border-slate-200/80 text-xs font-semibold text-slate-700">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#ff6b6b]"></span>
          <span>I ({t('quadrantRight')})</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#ffd93d]"></span>
          <span>II ({t('quadrantUpper')})</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#6bcb77]"></span>
          <span>III ({t('quadrantLeft')})</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#4d96ff]"></span>
          <span>IV ({t('quadrantLower')})</span>
        </div>
      </div>

      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[0, 0, 6.8]} fov={45} />
        <OrbitControls enablePan enableZoom enableRotate minDistance={2.5} maxDistance={10} target={[0, -0.2, 0]} />
        <hemisphereLight args={['#ffffff', '#e8cfc2', 0.7]} />
        <directionalLight position={[3, 4, 5]} intensity={1.3} castShadow />
        <directionalLight position={[-4, 2, 3]} intensity={0.45} />
        {/* Rim light from behind to outline the silhouette */}
        <directionalLight position={[0, 3, -5]} intensity={0.9} />

        <Suspense fallback={null}>
          <FemaleTorso />
          {([
            { side: 'left', pos: LEFT_POS, visible: showLeft },
            { side: 'right', pos: RIGHT_POS, visible: showRight }
          ] as const).map(({ side, pos, visible }) => (
            <group
              key={side}
              position={pos}
              rotation={[0, (side === 'left' ? -1 : 1) * OUTWARD_ANGLE, 0]}
              scale={BREAST_SCALE}
            >
              <BreastModel side={side} ghost={!visible} />
              {visible && getTumorPosList([0, 0, 0]).map((t, idx) => (
                <TumorMarker
                  key={`${side}-t-${idx}`}
                  position={[t.position[0], t.position[1], t.position[2] * DEPTH_SCALE]}
                  visible={showTumor}
                  scenarioName={scenarioName}
                  color={t.color}
                />
              ))}
            </group>
          ))}
        </Suspense>
      </Canvas>
    </div>
  );
}
