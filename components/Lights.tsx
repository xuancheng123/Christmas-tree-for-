
import React from 'react';

const Lights: React.FC = () => {
  return (
    <>
      {/* High intensity ambient light for soft, uniform brightness */}
      <ambientLight intensity={1.5} />
      
      {/* Soft directional light from top-front to define forms gently */}
      <directionalLight 
        position={[5, 15, 10]} 
        intensity={0.8} 
        color="#ffffff"
        castShadow
      />

      {/* Very soft fill light from the opposite side to prevent harsh shadows */}
      <pointLight position={[-10, 5, 10]} intensity={0.4} color="#fff8e1" />
      
      {/* Backlight for depth silhouette without being a visible 'source' */}
      <pointLight position={[0, 5, -10]} intensity={0.5} color="#ffffff" />
    </>
  );
};

export default Lights;
