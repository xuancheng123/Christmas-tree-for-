
import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { TreeState, PhotoData, HandData } from '../types';
import TreeParticles from './TreeParticles';
import PhotoCloud from './PhotoCloud';
import Lights from './Lights';
import SnowParticles from './SnowParticles';
import TreeStar from './TreeStar';
import Gifts from './Gifts';

interface ExperienceProps {
  state: TreeState;
  photos: PhotoData[];
  handData: HandData;
  focusedPhotoId: string | null;
  setFocusedPhotoId: (id: string | null) => void;
  setTreeState: (state: TreeState) => void;
}

const Experience: React.FC<ExperienceProps> = ({ 
  state, 
  photos, 
  handData, 
  focusedPhotoId,
  setFocusedPhotoId,
  setTreeState
}) => {
  const { camera } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame((stateObj, delta) => {
    // Zoom levels adjusted for 2.7 tree height
    const targetZ = state === TreeState.SCATTER ? 9 : 5.5;
    const targetY = state === TreeState.SCATTER ? 2.5 : 1.5;

    if (handData.detected && state === TreeState.SCATTER) {
      const tx = (handData.position.x - 0.5) * 4;
      const ty = (handData.position.y - 0.5) * -4;
      
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, tx, 0.05);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY + ty, 0.05);
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.05);
      camera.lookAt(0, 1.35, 0); // Center of 2.7 height tree

      if (groupRef.current) {
        groupRef.current.rotation.y += delta * 0.1 + (handData.rotation * 0.04);
      }
    } else {
      if (groupRef.current) {
        groupRef.current.rotation.y += delta * 0.12;
      }
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, 0, 0.05);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.05);
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.05);
      camera.lookAt(0, 1.35, 0); 
    }
  });

  return (
    <>
      <Lights />
      <SnowParticles />
      <group ref={groupRef}>
        <TreeParticles state={state} />
        <TreeStar />
        <Gifts state={state} />
        <PhotoCloud 
          photos={photos} 
          state={state} 
          handData={handData}
          focusedPhotoId={focusedPhotoId}
          setFocusedPhotoId={setFocusedPhotoId}
          setTreeState={setTreeState}
        />
      </group>
      
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]}>
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial 
          color="#010101" 
          roughness={0.1} 
          metalness={0.8}
          transparent
          opacity={0.6}
        />
      </mesh>
    </>
  );
};

export default Experience;
