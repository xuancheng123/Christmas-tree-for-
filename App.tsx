
import React, { useState, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { Bloom, EffectComposer, Vignette, Noise } from '@react-three/postprocessing';
import { TreeState, PhotoData, HandData } from './types';
import Experience from './components/Experience';
import HandTracker from './components/HandTracker';
import Overlay from './components/Overlay';

const App: React.FC = () => {
  const [treeState, setTreeState] = useState<TreeState>(TreeState.TREE);
  const [photos, setPhotos] = useState<PhotoData[]>([]);
  const [handData, setHandData] = useState<HandData>({
    isOpen: false,
    isFist: false,
    isGrabbing: false,
    rotation: 0,
    position: { x: 0, y: 0 },
    detected: false
  });
  const [focusedPhotoId, setFocusedPhotoId] = useState<string | null>(null);

  const handleUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const newPhotos: PhotoData[] = Array.from(files).map((file: File) => ({
        id: Math.random().toString(36).slice(2, 11),
        url: URL.createObjectURL(file)
      }));
      setPhotos(prev => [...prev, ...newPhotos]);
    }
  }, []);

  const handleHandUpdate = useCallback((data: HandData) => {
    setHandData(data);
    
    if (data.isFist) {
      setTreeState(TreeState.TREE);
      setFocusedPhotoId(null);
    } else if (data.isOpen) {
      setTreeState(TreeState.SCATTER);
    }
  }, []);

  return (
    <div className="relative w-full h-screen bg-[#050505] overflow-hidden">
      <Canvas
        shadows
        // Camera centered on the new small tree (height 2.7)
        camera={{ position: [0, 1.5, 5.5], fov: 38 }}
        gl={{ antialias: true, alpha: false, stencil: false, depth: true }}
        dpr={[1, 2]}
      >
        <color attach="background" args={['#010301']} />
        <Experience 
          state={treeState} 
          photos={photos} 
          handData={handData}
          focusedPhotoId={focusedPhotoId}
          setFocusedPhotoId={setFocusedPhotoId}
          setTreeState={setTreeState}
        />
        <EffectComposer enableNormalPass={false}>
          {/* Increased bloom for the star halo effect */}
          <Bloom 
            luminanceThreshold={0.8} 
            mipmapBlur 
            intensity={1.2} 
            radius={0.3}
          />
          <Noise opacity={0.01} />
          <Vignette eskil={false} offset={0.05} darkness={0.9} />
        </EffectComposer>
      </Canvas>

      <HandTracker onUpdate={handleHandUpdate} />
      <Overlay 
        photos={photos} 
        onUpload={handleUpload} 
        handData={handData} 
        treeState={treeState}
        focusedPhotoId={focusedPhotoId}
      />
    </div>
  );
};

export default App;
