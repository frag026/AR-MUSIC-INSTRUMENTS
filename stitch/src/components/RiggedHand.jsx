import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { HAND_CONNECTIONS } from '../utils/handTracker';

export default function RiggedHand({ landmarks, handedness }) {
  const groupRef = useRef();
  
  // Create joint spheres and bone cylinders
  const joints = useMemo(() => {
    return Array.from({ length: 21 }).map(() => ({
      position: new THREE.Vector3(),
      ref: { current: null }
    }));
  }, []);

  const bones = useMemo(() => {
    return HAND_CONNECTIONS.map(() => ({
      ref: { current: null }
    }));
  }, []);

  useFrame((state) => {
    if (!landmarks || !groupRef.current) return;

    const { width, height } = state.viewport;

    // Update joint positions
    landmarks.forEach((lm, i) => {
      // Map 0-1 to viewport range
      // MediaPipe: (0,0) is top-left. Mirroring is already handled by CSS transform on video/canvas, 
      // but here we are in 3D space. 
      // If we want to match the mirrored video:
      // X: (1 - lm.x) * width - (width/2)
      // Y: (1 - lm.y) * height - (height/2)
      
      const x = (0.5 - lm.x) * width; // Mirrored
      const y = (0.5 - lm.y) * height;
      const z = -lm.z * 5; // Scale depth

      const joint = joints[i];
      if (joint.ref.current) {
        joint.ref.current.position.set(x, y, z);
      }
    });

    // Update bone positions and rotations
    HAND_CONNECTIONS.forEach((connection, i) => {
      const [startIndex, endIndex] = connection;
      const start = landmarks[startIndex];
      const end = landmarks[endIndex];
      
      const startPos = new THREE.Vector3((0.5 - start.x) * width, (0.5 - start.y) * height, -start.z * 5);
      const endPos = new THREE.Vector3((0.5 - end.x) * width, (0.5 - end.y) * height, -end.z * 5);
      
      const bone = bones[i];
      if (bone.ref.current) {
        const direction = new THREE.Vector3().subVectors(endPos, startPos);
        const length = direction.length();
        
        bone.ref.current.position.copy(startPos).add(direction.multiplyScalar(0.5));
        bone.ref.current.scale.set(1, length, 1);
        
        // Orient cylinder to match direction
        bone.ref.current.quaternion.setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          direction.normalize()
        );
      }
    });
  });

  const color = handedness === 'Left' ? '#ff5e3a' : '#0088ff'; // Orange for left, Blue for right

  return (
    <group ref={groupRef}>
      {/* Joints */}
      {joints.map((joint, i) => (
        <mesh key={`joint-${i}`} ref={joint.ref}>
          <sphereGeometry args={[i === 0 ? 0.25 : 0.1, 24, 24]} />
          <meshStandardMaterial 
            color={color} 
            emissive={color} 
            emissiveIntensity={5}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Bones */}
      {bones.map((bone, i) => (
        <mesh key={`bone-${i}`} ref={bone.ref}>
          <cylinderGeometry args={[0.045, 0.045, 1, 12]} />
          <meshStandardMaterial 
            color="#ffffff" 
            emissive="#ffffff"
            emissiveIntensity={2}
            toneMapped={false}
            transparent
            opacity={0.9}
          />
        </mesh>
      ))}
    </group>
  );
}
