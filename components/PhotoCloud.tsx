
import React, { useRef, useMemo } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import { PhotoData, TreeState, HandData } from '../types';

interface PhotoCloudProps {
  photos: PhotoData[];
  state: TreeState;
  handData: HandData;
  focusedPhotoId: string | null;
  setFocusedPhotoId: (id: string | null) => void;
  setTreeState: (state: TreeState) => void;
}

const PhotoItem: React.FC<{ 
    photo: PhotoData, 
    index: number, 
    total: number, 
    state: TreeState,
    handData: HandData,
    focusedPhotoId: string | null,
    setFocusedPhotoId: (id: string | null) => void,
    setTreeState: (state: TreeState) => void
}> = ({ photo, index, total, state, handData, focusedPhotoId, setFocusedPhotoId, setTreeState }) => {
  const meshRef = useRef<THREE.Group>(null);
  const texture = useLoader(THREE.TextureLoader, photo.url);
  
  const initialPos = useMemo(() => {
    const ratio = index / (total || 1);
    const angle = ratio * Math.PI * 10 + (Math.random() * 1); 
    // Scaled for 2.7 height tree
    const radius = (1 - ratio * 0.6) * 0.8; 
    const height = ratio * 2.3 + 0.25;
    const depthOffset = (Math.random() - 0.5) * 0.2;
    return new THREE.Vector3(
      Math.cos(angle) * (radius + depthOffset), 
      height, 
      Math.sin(angle) * (radius + depthOffset)
    );
  }, [index, total]);

  const scatterPos = useMemo(() => {
    return new THREE.Vector3(
        (Math.random() - 0.5) * 8,
        Math.random() * 4 + 0.5,
        (Math.random() - 0.5) * 8
    );
  }, []);

  useFrame((stateObj, delta) => {
    if (!meshRef.current) return;
    
    const isFocused = focusedPhotoId === photo.id;
    let targetPos = state === TreeState.TREE ? initialPos : scatterPos;
    let targetScale = 0.35;

    if (isFocused) {
        const camDir = new THREE.Vector3(0, 0, -1).applyQuaternion(stateObj.camera.quaternion);
        const camPos = stateObj.camera.position.clone();
        targetPos = camPos.add(camDir.multiplyScalar(2)); 
        targetScale = 2.0;
        meshRef.current.lookAt(stateObj.camera.position);
    } else {
        meshRef.current.position.lerp(targetPos, 0.07);
        const s = THREE.MathUtils.lerp(meshRef.current.scale.x, targetScale, 0.1);
        meshRef.current.scale.set(s, s, s);
        
        if (state === TreeState.SCATTER) {
            meshRef.current.rotation.y += delta * 0.3;
            meshRef.current.rotation.x += delta * 0.1;
        } else {
            meshRef.current.rotation.y = Math.atan2(meshRef.current.position.x, meshRef.current.position.z);
            meshRef.current.rotation.x = -0.1;
        }
    }

    if (isFocused) {
        meshRef.current.position.lerp(targetPos, 0.12);
        const s = THREE.MathUtils.lerp(meshRef.current.scale.x, targetScale, 0.1);
        meshRef.current.scale.set(s, s, s);
    }
  });

  return (
    <group ref={meshRef} onClick={(e) => {
        e.stopPropagation();
        if (focusedPhotoId === photo.id) {
            setFocusedPhotoId(null);
            setTreeState(TreeState.SCATTER);
        } else {
            setFocusedPhotoId(photo.id);
            setTreeState(TreeState.FOCUS);
        }
    }}>
      <mesh>
        <planeGeometry args={[1, 1]} />
        <meshStandardMaterial map={texture} side={THREE.DoubleSide} roughness={0.3} metalness={0.1} />
      </mesh>
      
      <mesh position={[0, 0, -0.05]}>
        <boxGeometry args={[1.04, 1.04, 0.04]} />
        <meshStandardMaterial color="#c5a059" metalness={0.8} roughness={0.2} />
      </mesh>
    </group>
  );
};

const PhotoCloud: React.FC<PhotoCloudProps> = ({ photos, state, handData, focusedPhotoId, setFocusedPhotoId, setTreeState }) => {
  return (
    <group>
      {photos.map((photo, i) => (
        <PhotoItem 
            key={photo.id} 
            photo={photo} 
            index={i} 
            total={photos.length} 
            state={state} 
            handData={handData}
            focusedPhotoId={focusedPhotoId}
            setFocusedPhotoId={setFocusedPhotoId}
            setTreeState={setTreeState}
        />
      ))}
    </group>
  );
};

export default PhotoCloud;
