
import React, { useEffect, useRef } from 'react';
import { HandData } from '../types';

interface HandTrackerProps {
  onUpdate: (data: HandData) => void;
}

const HandTracker: React.FC<HandTrackerProps> = ({ onUpdate }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const handsRef = useRef<any>(null);

  useEffect(() => {
    if (!videoRef.current) return;

    // @ts-ignore
    const hands = new window.Hands({
      locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
    });

    hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 1,
      minDetectionConfidence: 0.7,
      minTrackingConfidence: 0.7,
    });

    hands.onResults((results: any) => {
      if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        const landmarks = results.multiHandLandmarks[0];
        
        // Calculate gestures
        // 1. Open Hand vs Fist
        // Distance from tip of fingers to palm base
        const fingers = [8, 12, 16, 20]; // index, middle, ring, pinky tips
        const wrist = landmarks[0];
        const fingerStates = fingers.map(idx => {
            const tip = landmarks[idx];
            const dist = Math.sqrt(Math.pow(tip.x - wrist.x, 2) + Math.pow(tip.y - wrist.y, 2));
            return dist > 0.2; // Threshold for extended finger
        });
        
        const isOpen = fingerStates.filter(s => s).length >= 3;
        const isFist = fingerStates.filter(s => s).length <= 1;

        // 2. Grabbing (Pinch)
        // Distance between thumb tip (4) and index tip (8)
        const thumbTip = landmarks[4];
        const indexTip = landmarks[8];
        const pinchDist = Math.sqrt(Math.pow(thumbTip.x - indexTip.x, 2) + Math.pow(thumbTip.y - indexTip.y, 2));
        const isGrabbing = pinchDist < 0.05;

        // 3. Rotation
        // Angle between wrist and middle finger base (9)
        const middleBase = landmarks[9];
        const rotation = Math.atan2(middleBase.y - wrist.y, middleBase.x - wrist.x);

        onUpdate({
          isOpen,
          isFist,
          isGrabbing,
          rotation,
          position: { x: landmarks[9].x, y: landmarks[9].y },
          detected: true
        });
      } else {
        onUpdate({
          isOpen: false,
          isFist: false,
          isGrabbing: false,
          rotation: 0,
          position: { x: 0.5, y: 0.5 },
          detected: false
        });
      }
    });

    // @ts-ignore
    const camera = new window.Camera(videoRef.current, {
      onFrame: async () => {
        await hands.send({ image: videoRef.current! });
      },
      width: 640,
      height: 480,
    });

    camera.start();
    handsRef.current = hands;

    return () => {
      camera.stop();
      hands.close();
    };
  }, [onUpdate]);

  return (
    <video
      ref={videoRef}
      className="fixed bottom-4 right-4 w-48 h-36 rounded-xl border-2 border-gold/30 mirror transform scale-x-[-1] opacity-0 pointer-events-none"
    />
  );
};

export default HandTracker;
