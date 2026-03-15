import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useApp } from '../stores/AppContext';
import audioEngine from '../utils/audioEngine';
import RiggedHand from './RiggedHand';

// --- Geometry Factories ---
function createGalaxyGeometry(count) {
  const pos = new Float32Array(count * 3);
  const initPos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const siz = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const radius = Math.random() * 20 + 1;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos((Math.random() * 2) - 1);

    pos[i3] = radius * Math.sin(phi) * Math.cos(theta);
    pos[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    pos[i3 + 2] = radius * Math.cos(phi);
    
    initPos[i3] = pos[i3];
    initPos[i3 + 1] = pos[i3 + 1];
    initPos[i3 + 2] = pos[i3 + 2];

    const c = new THREE.Color().setHSL(0.6 + Math.random() * 0.2, 0.8, 0.5);
    col[i3] = c.r; col[i3 + 1] = c.g; col[i3 + 2] = c.b;
    siz[i] = Math.random() * 2 + 0.5;
  }
  return [pos, initPos, col, siz];
}

function createFractalGeometry(count) {
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const c = new THREE.Color().setHSL(0.5 + Math.random() * 0.3, 0.9, 0.6);
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  return [pos, col];
}

// --- Shared Utility ---
function getHandState(hands) {
  if (!hands || hands.length === 0) return { x: 0, y: 0, z: 0, rot: 0, open: true, active: false };
  const h = hands[0];
  return {
    x: (h.center.x - 0.5) * 2, // -1 to 1
    y: -(h.center.y - 0.5) * 2, // -1 to 1
    z: h.center.z,
    rot: h.rotation,
    open: h.isOpen,
    isFist: h.isFist,
    active: true,
  };
}

// --- Mode 1: Particle Galaxy ---
function ParticleGalaxy({ count = 8000 }) {
  const meshRef = useRef();
  const { state } = useApp();
  
  const [positions, initialPositions, colors, sizes] = useMemo(() => createGalaxyGeometry(count), [count]);

  useFrame((ctx) => {
    if (!meshRef.current) return;
    const time = ctx.clock.elapsedTime;
    const audio = audioEngine.updateAudioFeatures();
    const hand = getHandState(state.handTracking.hands);

    meshRef.current.rotation.y = time * 0.05 + hand.x * 2 * state.handSensitivity;
    meshRef.current.rotation.x = Math.sin(time * 0.1) * 0.2 + hand.y * state.handSensitivity;

    const energy = 1 + (hand.y * 2 * state.handSensitivity) + (audio.bass * 2 * state.micSensitivity);
    const expansion = hand.isFist ? 0.2 : (hand.open ? 1.5 : 1.0);
    
    // Scale material size with high frequencies (sparks)
    meshRef.current.material.size = 0.05 + (audio.high * 0.2 * state.micSensitivity);
    meshRef.current.material.opacity = 0.4 + (audio.volume * state.micSensitivity);

    const posAttr = meshRef.current.geometry.attributes.position;
    const posArray = posAttr.array;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      // Pulse outwards based on expansion
      const initX = initialPositions[i3];
      const initY = initialPositions[i3 + 1];
      const initZ = initialPositions[i3 + 2];

      posArray[i3] = initX * expansion + Math.sin(time * 0.5 + i * 0.01) * energy;
      posArray[i3 + 1] = initY * expansion + Math.cos(time * 0.3 + i * 0.02) * energy;
      posArray[i3 + 2] = initZ * expansion + Math.sin(time * 0.4 + i * 0.015) * energy;
    }
    posAttr.needsUpdate = true;
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={count} array={colors} itemSize={3} />
        <bufferAttribute attach="attributes-size" count={count} array={sizes} itemSize={1} />
      </bufferGeometry>
      <pointsMaterial size={0.05} vertexColors transparent opacity={0.8} sizeAttenuation blending={THREE.AdditiveBlending} depthWrite={false} />
    </points>
  );
}

// --- Mode 2: Energy Vortex ---
function EnergyVortex({ rings = 50 }) {
  const groupRef = useRef();
  const { state } = useApp();

  useFrame((ctx) => {
    if (!groupRef.current) return;
    const time = ctx.clock.elapsedTime;
    const audio = audioEngine.updateAudioFeatures();
    const hand = getHandState(state.handTracking.hands);

    const baseRotation = hand.active ? hand.rot * state.handSensitivity : time * 0.2;
    const twist = hand.x * 2 * state.handSensitivity;
    const collapse = hand.isFist ? 0.1 : 1.0;

    groupRef.current.children.forEach((ring, i) => {
      // Rotate based on index creating a spiral
      ring.rotation.z = baseRotation + (i * 0.1) + (twist * i * 0.05);
      
      // Scale based on audio bass and hand state
      const audioScale = 1 + (audio.bass * 0.5 * state.micSensitivity * (i / rings));
      const s = ((i + 1) * 0.2 * collapse) * audioScale;
      ring.scale.set(s, s, s);
      
      // Z depth spacing
      ring.position.z = -i * 0.5 * collapse;
      
      // Color intensity based on volume
      if (ring.material) {
        ring.material.opacity = 0.1 + (audio.volume * 0.8 * state.micSensitivity);
      }
    });
  });

  return (
    <group ref={groupRef} position={[0, 0, 5]}>
      {Array.from({ length: rings }).map((_, i) => (
        <mesh key={i}>
          <ringGeometry args={[0.9, 1.0, 32]} />
          <meshBasicMaterial 
            color={new THREE.Color().setHSL(0.7 + i * 0.01, 0.8, 0.6)} 
            transparent 
            opacity={0.5} 
            blending={THREE.AdditiveBlending} 
            side={THREE.DoubleSide} 
          />
        </mesh>
      ))}
    </group>
  );
}

// --- Mode 3: Fractal Field ---
function FractalField({ count = 200 }) {
  const meshRef = useRef();
  const { state } = useApp();

  const [positions, colors] = useMemo(() => createFractalGeometry(count), [count]);

  useFrame((ctx) => {
    if (!meshRef.current) return;
    const time = ctx.clock.elapsedTime;
    const audio = audioEngine.updateAudioFeatures();
    const hand = getHandState(state.handTracking.hands);

    // Fractal symmetry control
    const symmetry = Math.floor(3 + Math.abs(hand.rot * 3 * state.handSensitivity));
    const spread = hand.open ? (1 + hand.y * state.handSensitivity) : (0.2 + hand.y * 0.5 * state.handSensitivity);
    const audioMod = 1 + audio.mid * state.micSensitivity;

    const posAttr = meshRef.current.geometry.attributes.position;
    const posArray = posAttr.array;

    for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        const angle = (i / count) * Math.PI * 2 * symmetry + time;
        const radius = (i / count) * 10 * spread * audioMod;
        
        posArray[i3] = Math.cos(angle) * radius;
        posArray[i3 + 1] = Math.sin(angle) * radius;
        posArray[i3 + 2] = Math.sin(i * 0.1 + time) * 2 * hand.x;
    }
    posAttr.needsUpdate = true;
    
    meshRef.current.rotation.z = time * 0.1;
    meshRef.current.rotation.x = Math.sin(time * 0.2) * 0.2;
  });

  return (
    <lineSegments ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={count} array={colors} itemSize={3} />
      </bufferGeometry>
      <lineBasicMaterial vertexColors transparent opacity={0.6} blending={THREE.AdditiveBlending} />
    </lineSegments>
  );
}

export default function CosmicBackground() {
  const { state } = useApp();

  return (
    <div className="fixed inset-0 z-0">
      <Canvas
        camera={{ position: [0, 0, 10], fov: 60 }}
        gl={{ alpha: true, antialias: true }}
      >
        <ambientLight intensity={0.2} />
        {state.visualMode === 'galaxy' && <ParticleGalaxy />}
        {state.visualMode === 'vortex' && <EnergyVortex />}
        {state.visualMode === 'fractal' && <FractalField />}
        
        {/* Render 3D Rigged Hands */}
        {state.handTracking?.hands?.map((hand, idx) => (
          <RiggedHand 
            key={idx} 
            landmarks={hand.landmarks} 
            handedness={hand.handedness} 
          />
        ))}
      </Canvas>
      {/* Background gradient behind canvas - making it very subtle to see camera */}
      <div className="fixed inset-0 -z-10" style={{ background: 'radial-gradient(ellipse at center, rgba(10, 10, 42, 0.4) 0%, #000000 100%)' }} />
    </div>
  );
}
