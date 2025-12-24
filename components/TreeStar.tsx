
import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const TreeStar: React.FC = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  const pointLightRef = useRef<THREE.PointLight>(null);

  useFrame((state) => {
    const time = state.clock.elapsedTime;
    if (meshRef.current) {
      meshRef.current.rotation.y = Math.sin(time * 0.5) * 0.2;
      const pulse = 1 + Math.sin(time * 2) * 0.05;
      meshRef.current.scale.setScalar(pulse);
    }
    // Flicker/glow effect for the light
    if (pointLightRef.current) {
        pointLightRef.current.intensity = 2.0 + Math.sin(time * 4) * 0.5;
    }
  });

  const starShape = useMemo(() => {
    const shape = new THREE.Shape();
    const points = 5;
    const outerRadius = 0.18; // Shrunk further
    const innerRadius = 0.07;
    
    for (let i = 0; i < points * 2; i++) {
      const radius = i % 2 === 0 ? outerRadius : innerRadius;
      const angle = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
      if (i === 0) shape.moveTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
      else shape.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
    }
    shape.closePath();

    const holePath = new THREE.Path();
    const holeOuter = outerRadius * 0.5;
    const holeInner = innerRadius * 0.5;
    for (let i = 0; i < points * 2; i++) {
      const radius = i % 2 === 0 ? holeOuter : holeInner;
      const angle = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
      if (i === 0) holePath.moveTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
      else holePath.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
    }
    holePath.closePath();
    shape.holes.push(holePath);

    return shape;
  }, []);

  const extrudeSettings = { depth: 0.08, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02 };

  return (
    <group position={[0, 2.75, 0]}> {/* Positioned for TREE_HEIGHT = 2.7 */}
      <mesh ref={meshRef}>
        <extrudeGeometry args={[starShape, extrudeSettings]} />
        <meshStandardMaterial 
            color="#ffe066" 
            metalness={1.0} 
            roughness={0.05}
            emissive="#d4af37"
            emissiveIntensity={4.0}
        />
      </mesh>
      
      {/* High-intensity point light for halo/bloom effect */}
      <pointLight 
        ref={pointLightRef}
        intensity={2.5} 
        distance={5} 
        decay={2} 
        color="#ffcc33" 
      />
    </group>
  );
};

export default TreeStar;
