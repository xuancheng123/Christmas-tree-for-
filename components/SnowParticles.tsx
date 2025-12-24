
import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const SNOW_COUNT = 3000; // Increased density

const SnowParticles: React.FC = () => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  const snowData = useMemo(() => {
    return Array.from({ length: SNOW_COUNT }).map(() => ({
      position: new THREE.Vector3(
        (Math.random() - 0.5) * 60,
        Math.random() * 40,
        (Math.random() - 0.5) * 60
      ),
      speed: 0.06 + Math.random() * 0.1, // Medium falling speed
      scale: 0.01 + Math.random() * 0.04, // Varied sizes
      phase: Math.random() * Math.PI * 2
    }));
  }, []);

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.elapsedTime;

    snowData.forEach((data, i) => {
      data.position.y -= data.speed;
      
      if (data.position.y < -5) {
        data.position.y = 35;
        data.position.x = (Math.random() - 0.5) * 60;
        data.position.z = (Math.random() - 0.5) * 60;
      }

      dummy.position.copy(data.position);
      const sparkle = 0.8 + Math.sin(time * 2 + data.phase) * 0.2;
      dummy.scale.setScalar(data.scale * sparkle);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[null as any, null as any, SNOW_COUNT]}>
      <sphereGeometry args={[1, 4, 4]} />
      <meshBasicMaterial color="#ffffff" transparent opacity={0.65} />
    </instancedMesh>
  );
};

export default SnowParticles;