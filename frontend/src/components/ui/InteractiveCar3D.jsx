import React, { useState, useRef, useEffect } from 'react';
import heroImg from '../../assets/hero.png';

const InteractiveCar3D = () => {
  const containerRef = useRef(null);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);

  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left; // x position within the element
    const y = e.clientY - rect.top;  // y position within the element
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    // Calculate rotation based on mouse position (max 15 degrees)
    const rotateX = ((y - centerY) / centerY) * -15;
    const rotateY = ((x - centerX) / centerX) * 15;
    
    setRotation({ x: rotateX, y: rotateY });
  };

  const handleMouseEnter = () => setIsHovering(true);
  
  const handleMouseLeave = () => {
    setIsHovering(false);
    // Reset rotation smoothly
    setRotation({ x: 0, y: 0 });
  };

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-full flex items-center justify-center perspective-[1000px] cursor-grab active:cursor-grabbing z-50"
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div 
        className="relative w-[120%] h-[120%] transition-transform duration-200 ease-out preserve-3d"
        style={{ 
          transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg) scale(${isHovering ? 1.05 : 1})`,
          transition: isHovering ? 'transform 0.1s ease-out' : 'transform 0.5s ease-out'
        }}
      >
        {/* Glow effect behind the car */}
        <div 
          className="absolute inset-0 bg-blue-500/20 blur-[80px] rounded-full mix-blend-screen transition-opacity duration-500"
          style={{ 
            opacity: isHovering ? 0.8 : 0.3,
            transform: `translateZ(-50px)`
          }}
        ></div>

        {/* The Car Image with 3D Pop */}
        <img 
          src={heroImg} 
          alt="EV Car" 
          className="w-full h-full object-contain object-center drop-shadow-2xl"
          style={{
            transform: 'translateZ(50px)',
            filter: `drop-shadow(0px 20px 30px rgba(0,0,0,0.8)) drop-shadow(0px ${isHovering ? '0px' : '0px'} ${isHovering ? '40px' : '0px'} rgba(59,130,246,0.5))`
          }}
          draggable="false"
        />

        {/* Interactive floating particles */}
        {isHovering && (
          <>
             <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-cyan-400 rounded-full blur-[1px] animate-pulse" style={{transform: 'translateZ(80px)'}}></div>
             <div className="absolute bottom-1/3 right-1/4 w-3 h-3 bg-blue-500 rounded-full blur-[2px] animate-pulse delay-75" style={{transform: 'translateZ(100px)'}}></div>
          </>
        )}
      </div>
      
      {/* Subtle interaction hint */}
      <div 
        className="absolute bottom-4 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-widest text-gray-500 font-bold transition-opacity duration-300"
        style={{ opacity: isHovering ? 0 : 0.7 }}
      >
        Hover & Interact
      </div>
    </div>
  );
};

export default InteractiveCar3D;
