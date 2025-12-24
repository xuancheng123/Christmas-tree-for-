
import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TreeState } from '../types';

interface TreeParticlesProps {
  state: TreeState;
}

const ORNAMENT_COUNT = 1000; // Lowered ornament density
const GREEN_FILLER_COUNT = 1000; // Increased filler count for a greener look

const TreeParticles: React.FC<TreeParticlesProps> = ({ state }) => {
  const ornamentsRef = useRef<THREE.InstancedMesh>(null);
  const fillerRef = useRef<THREE.InstancedMesh>(null);
  
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const data = useMemo(() => {
    const ornaments = [];
    const fillers = [];

    // Shrunk dimensions by another 1/3 (from 4.0 to ~2.7 height)
    const TREE_HEIGHT = 2.7;
    const TREE_RADIUS = 0.85;

    for (let i = 0; i < ORNAMENT_COUNT; i++) {
      const ratio = i / ORNAMENT_COUNT;
      const height = ratio * TREE_HEIGHT;
      // Increased exponent to 1.5 for sharper conical taper at the top
      const radius = Math.pow(1 - ratio, 1.5) * TREE_RADIUS; 
      const angle = ratio * Math.PI * 50;
      
      const jitter = 0.15;
      const treePos = new THREE.Vector3(
        Math.cos(angle) * radius + (Math.random() - 0.5) * jitter,
        height + (Math.random() - 0.5) * 0.05,
        Math.sin(angle) * radius + (Math.random() - 0.5) * jitter
      );

      const scatterPos = new THREE.Vector3(
        (Math.random() - 0.5) * 12,
        Math.random() * 6,
        (Math.random() - 0.5) * 12
      );

      const rand = Math.random();
      let type = 0;
      if (rand > 0.75) type = 2; // Green
      else if (rand > 0.4) type = 1; // Red
      else type = 0; // Gold
      
      const topScaleMult = ratio > 0.8 ? 0.6 : 1.0;
      const scale = type === 2 ? 0.35 : 0.65;
      
      ornaments.push({ 
        treePos, 
        scatterPos, 
        type, 
        scale: scale * (0.6 + Math.random() * 0.8) * topScaleMult, 
        phase: Math.random() * Math.PI * 2,
        rotationOffset: new THREE.Euler(Math.random() * 2, Math.random() * 2, Math.random() * 2)
      });
    }

    for (let i = 0; i < GREEN_FILLER_COUNT; i++) {
        const ratio = Math.random();
        const height = ratio * TREE_HEIGHT;
        const radius = Math.random() * Math.pow(1 - ratio, 1.2) * TREE_RADIUS;
        const angle = Math.random() * Math.PI * 2;
        fillers.push({
            treePos: new THREE.Vector3(Math.cos(angle) * radius, height, Math.sin(angle) * radius),
            scatterPos: new THREE.Vector3((Math.random() - 0.5) * 8, Math.random() * 5, (Math.random() - 0.5) * 8),
            scale: 0.06 + Math.random() * 0.15
        });
    }

    return { ornaments, fillers };
  }, []);

  useFrame((stateObj, delta) => {
    const time = stateObj.clock.elapsedTime;

    if (ornamentsRef.current) {
      data.ornaments.forEach((obj, i) => {
        const target = state === TreeState.TREE ? obj.treePos : obj.scatterPos;
        ornamentsRef.current!.getMatrixAt(i, dummy.matrix);
        dummy.matrix.decompose(dummy.position, dummy.quaternion, dummy.scale);
        dummy.position.lerp(target, 0.05);
        const baseSize = state === TreeState.TREE ? 0.07 : 0.05;
        dummy.scale.setScalar(obj.scale * baseSize);
        if (state === TreeState.SCATTER) {
            dummy.rotation.x += delta * 0.3;
            dummy.rotation.y += delta * 0.1;
        } else {
            dummy.rotation.set(obj.rotationOffset.x, time * 0.1 + obj.phase, obj.rotationOffset.z);
        }
        dummy.updateMatrix();
        ornamentsRef.current!.setMatrixAt(i, dummy.matrix);
        
        const gold = new THREE.Color('#d4af37'); 
        const red = new THREE.Color('#8b0000'); 
        const forestGreen = new THREE.Color('#0b2a0b');
        
        let color = gold;
        if (obj.type === 1) color = red;
        if (obj.type === 2) color = forestGreen;
        ornamentsRef.current!.setColorAt(i, color);
      });
      ornamentsRef.current.instanceMatrix.needsUpdate = true;
      if (ornamentsRef.current.instanceColor) ornamentsRef.current.instanceColor.needsUpdate = true;
    }

    if (fillerRef.current) {
        data.fillers.forEach((obj, i) => {
            const target = state === TreeState.TREE ? obj.treePos : obj.scatterPos;
            fillerRef.current!.getMatrixAt(i, dummy.matrix);
            dummy.matrix.decompose(dummy.position, dummy.quaternion, dummy.scale);
            dummy.position.lerp(target, 0.03);
            dummy.scale.setScalar(obj.scale * (state === TreeState.TREE ? 0.1 : 0.05));
            dummy.updateMatrix();
            fillerRef.current!.setMatrixAt(i, dummy.matrix);
        });
        fillerRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      <instancedMesh ref={ornamentsRef} args={[null as any, null as any, ORNAMENT_COUNT]}>
        <sphereGeometry args={[1, 12, 12]} />
        <meshStandardMaterial roughness={0.3} metalness={0.7} />
      </instancedMesh>

      <instancedMesh ref={fillerRef} args={[null as any, null as any, GREEN_FILLER_COUNT]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#0b2a0b" roughness={0.7} metalness={0.2} />
      </instancedMesh>
    </group>
  );
};

export default TreeParticles;
