
import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TreeState } from '../types';

interface GiftsProps {
  state: TreeState;
}

const GIFT_COUNT = 24; // Increased count

const Gifts: React.FC<GiftsProps> = ({ state }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const giftData = useMemo(() => {
    const gifts = [];
    const colors = ['#d4af37', '#b31b1b', '#1b4d1b', '#0047ab', '#800080'];
    
    for (let i = 0; i < GIFT_COUNT; i++) {
      const angle = (i / GIFT_COUNT) * Math.PI * 2 + Math.random();
      const radius = 0.85 + Math.random() * 0.7; // Matches new TREE_RADIUS
      const treePos = new THREE.Vector3(
        Math.cos(angle) * radius,
        0.1,
        Math.sin(angle) * radius
      );
      
      const scatterPos = new THREE.Vector3(
        (Math.random() - 0.5) * 12,
        Math.random() * 4,
        (Math.random() - 0.5) * 12
      );

      gifts.push({
        treePos,
        scatterPos,
        color: new THREE.Color(colors[i % colors.length]),
        scale: 0.15 + Math.random() * 0.25,
        rotation: new THREE.Euler(0, Math.random() * Math.PI, 0)
      });
    }
    return gifts;
  }, []);

  useFrame((stateObj, delta) => {
    if (!meshRef.current) return;
    
    giftData.forEach((data, i) => {
      const target = state === TreeState.TREE ? data.treePos : data.scatterPos;
      meshRef.current!.getMatrixAt(i, dummy.matrix);
      dummy.matrix.decompose(dummy.position, dummy.quaternion, dummy.scale);
      
      dummy.position.lerp(target, 0.05);
      dummy.scale.setScalar(data.scale);
      
      if (state === TreeState.TREE) {
        dummy.rotation.copy(data.rotation);
      } else {
        dummy.rotation.x += delta * 0.5;
        dummy.rotation.y += delta * 0.3;
      }
      
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
      meshRef.current!.setColorAt(i, data.color);
    });
    
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[null as any, null as any, GIFT_COUNT]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial roughness={0.1} metalness={0.9} />
    </instancedMesh>
  );
};

export default Gifts;
