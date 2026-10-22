'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';

const BREAST_RADIUS = 0.7;
const SKIN_COLOR = '#efc7b1';
const AREOLA_COLOR = '#c4877a';
const NIPPLE_COLOR = '#a9695c';

// Torso is an elliptical lathe; its center sits behind the breasts so the
// chest surface lines up with the breast base (z ≈ 0).
export const TORSO_CENTER_Z = -0.8;
const TORSO_DEPTH_SCALE = 0.5;

/**
 * Shape a point on the base hemisphere (dome along +z) into a more natural
 * breast: slight downward sag toward the tip, a fuller lower pole and a
 * small outward (lateral) lean.
 */
function shapeBreast(x: number, y: number, z: number, sideSign: number): [number, number, number] {
  const t = Math.max(z, 0) / BREAST_RADIUS; // 0 at the chest, 1 at the tip
  const sag = 0.16 * BREAST_RADIUS * t * t;
  let ny = y - sag;
  if (y < 0) ny += y * 0.08 * t;
  const nx = x + sideSign * 0.05 * BREAST_RADIUS * t;
  return [nx, ny, z * 0.8];
}

function surfacePoint(x: number, y: number, sideSign: number, lift = 0.01): [number, number, number] {
  const z = Math.sqrt(Math.max(BREAST_RADIUS ** 2 - x * x - y * y, 0));
  const [nx, ny, nz] = shapeBreast(x, y, z, sideSign);
  return [nx, ny, nz + lift];
}

function useBreastGeometry(sideSign: number) {
  return useMemo(() => {
    // Extend past the equator so the base sinks into the curved chest wall
    const geo = new THREE.SphereGeometry(BREAST_RADIUS, 96, 64, 0, Math.PI * 2, 0, Math.PI * 0.62);
    geo.rotateX(Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const skin = new THREE.Color(SKIN_COLOR);
    const areola = new THREE.Color(AREOLA_COLOR);
    const c = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);

      // Areola blended into the skin via vertex colors
      const d = Math.sqrt(x * x + y * y);
      const k = z > 0 ? THREE.MathUtils.smoothstep(0.15, 0.1, d) : 0;
      c.copy(skin).lerp(areola, k);
      colors.set([c.r, c.g, c.b], i * 3);

      const [nx, ny, nz] = shapeBreast(x, y, z, sideSign);
      pos.setXYZ(i, nx, ny, nz);
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, [sideSign]);
}

interface BreastModelProps {
  side: 'left' | 'right';
  // Faded rendering for the breast that is not selected in single-side mode
  ghost?: boolean;
}

export function BreastModel({ side, ghost = false }: BreastModelProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const sideSign = side === 'left' ? -1 : 1;
  const geometry = useBreastGeometry(sideSign);

  useFrame((state) => {
    if (meshRef.current) {
      const breathe = Math.sin(state.clock.elapsedTime * 0.5) * 0.015;
      meshRef.current.scale.z = 1 + breathe;
    }
  });

  const nipple = surfacePoint(0, 0, sideSign, 0.015);

  // Quadrant guide lines following the breast surface
  const guides = useMemo(() => {
    const steps = 40;
    const span = 0.58;
    const horizontal: [number, number, number][] = [];
    const vertical: [number, number, number][] = [];
    for (let i = 0; i <= steps; i++) {
      const u = -span + (2 * span * i) / steps;
      horizontal.push(surfacePoint(u, 0, sideSign, 0.006));
      vertical.push(surfacePoint(0, u, sideSign, 0.006));
    }
    return { horizontal, vertical };
  }, [sideSign]);

  const quadrantDots: { pos: [number, number, number]; color: string }[] = [
    { pos: surfacePoint(0.32, 0, sideSign), color: '#ff6b6b' },  // Q1 - Kanan (Right)
    { pos: surfacePoint(0, 0.32, sideSign), color: '#ffd93d' },  // Q2 - Atas (Top)
    { pos: surfacePoint(-0.32, 0, sideSign), color: '#6bcb77' }, // Q3 - Kiri (Left)
    { pos: surfacePoint(0, -0.32, sideSign), color: '#4d96ff' }  // Q4 - Bawah (Bottom)
  ];

  return (
    <group>
      <mesh ref={meshRef} geometry={geometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          vertexColors
          roughness={0.55}
          sheen={0.6}
          sheenColor="#ffd9c7"
          transparent
          opacity={ghost ? 0.25 : 0.9}
        />
      </mesh>

      {!ghost && (
        <>
          {/* Nipple */}
          <mesh position={nipple} scale={[1, 1, 1.3]}>
            <sphereGeometry args={[0.045, 24, 24]} />
            <meshStandardMaterial color={NIPPLE_COLOR} roughness={0.6} />
          </mesh>

          <Line points={guides.horizontal} color="#b9806f" lineWidth={1} transparent opacity={0.45} />
          <Line points={guides.vertical} color="#b9806f" lineWidth={1} transparent opacity={0.45} />

          {quadrantDots.map((dot) => (
            <mesh key={dot.color} position={dot.pos}>
              <sphereGeometry args={[0.03, 16, 16]} />
              <meshBasicMaterial color={dot.color} />
            </mesh>
          ))}
        </>
      )}
    </group>
  );
}

/**
 * Stylized female torso (mannequin bust): waist, ribcage, shoulders and neck.
 */
export function FemaleTorso() {
  const groupRef = useRef<THREE.Group>(null);

  const torsoGeometry = useMemo(() => {
    // Profile as (radius, height), from the waist up to the base of the neck
    const profile = new THREE.SplineCurve([
      new THREE.Vector2(1.4, -3.1),
      new THREE.Vector2(1.22, -2.3),
      new THREE.Vector2(1.3, -1.6),
      new THREE.Vector2(1.58, -0.6),
      new THREE.Vector2(1.72, 0.1),
      new THREE.Vector2(1.78, 0.7),
      new THREE.Vector2(2.0, 1.2),
      new THREE.Vector2(2.02, 1.55),
      new THREE.Vector2(1.72, 1.85),
      new THREE.Vector2(1.1, 2.1),
      new THREE.Vector2(0.58, 2.35)
    ]);
    const points = [
      new THREE.Vector2(0, -3.1),
      ...profile.getPoints(80),
      new THREE.Vector2(0, 2.35)
    ];
    const geo = new THREE.LatheGeometry(points, 96);
    geo.scale(1, 1, TORSO_DEPTH_SCALE);
    geo.computeVertexNormals();
    return geo;
  }, []);

  useFrame((state) => {
    if (groupRef.current) {
      const breathe = Math.sin(state.clock.elapsedTime * 0.5) * 0.006;
      groupRef.current.scale.set(1 + breathe, 1, 1 + breathe * 2);
    }
  });

  const skin = (
    <meshPhysicalMaterial color={SKIN_COLOR} roughness={0.6} sheen={0.5} sheenColor="#ffe1d2" />
  );

  return (
    <group ref={groupRef} position={[0, 0, TORSO_CENTER_Z]}>
      {/* Chest, ribcage and waist */}
      <mesh geometry={torsoGeometry} castShadow receiveShadow>
        {skin}
      </mesh>

      {/* Neck */}
      <mesh position={[0, 2.65, -0.05]} scale={[1, 1, 0.8]} castShadow>
        <cylinderGeometry args={[0.4, 0.48, 0.75, 48]} />
        {skin}
      </mesh>

    </group>
  );
}

export function TumorMarker({ position, visible, scenarioName, color: customColor }: {
  position: [number, number, number];
  visible: boolean;
  scenarioName?: string;
  color?: string;
}) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current && visible) {
      meshRef.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 4) * 0.15);
    }
  });

  if (!visible) return null;

  const color = customColor || {
    'kuadran_I': '#ff6b6b',
    'kuadran_II': '#ffd93d',
    'kuadran_III': '#6bcb77',
    'kuadran_IV': '#4d96ff',
    'kuadran_I_II': '#ff7b00',
    'kuadran_I_III': '#a020f0',
    'kuadran_I_IV': '#e066ff',
    'kuadran_II_III': '#33ff77',
    'kuadran_II_IV': '#00ffff',
    'kuadran_III_IV': '#0080ff'
  }[scenarioName || ''] || '#ff3344';

  // Tumors sit inside the tissue; render them on top so they stay visible
  // through the translucent breast.
  return (
    <group position={position}>
      <mesh ref={meshRef} renderOrder={10}>
        <sphereGeometry args={[0.1, 32, 32]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} transparent depthTest={false} />
      </mesh>
      <mesh renderOrder={9}>
        <sphereGeometry args={[0.17, 32, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0.18} depthTest={false} depthWrite={false} />
      </mesh>
      <mesh renderOrder={10}>
        <boxGeometry args={[0.008, 0.26, 0.008]} />
        <meshBasicMaterial color={color} transparent depthTest={false} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]} renderOrder={10}>
        <boxGeometry args={[0.008, 0.26, 0.008]} />
        <meshBasicMaterial color={color} transparent depthTest={false} />
      </mesh>
    </group>
  );
}
