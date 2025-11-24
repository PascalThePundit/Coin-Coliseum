import { useState, useEffect } from 'react';

// Simple hook to manage background animations
export const useBackgroundAnimation = () => {
  const [particles, setParticles] = useState<Array<{
    id: number;
    x: number;
    y: number;
    size: number;
    opacity: number;
    color: string;
  }>>([]);

  // Initialize particles
  useEffect(() => {
    const initialParticles = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      size: Math.random() * 20 + 10,
      opacity: Math.random() * 0.5 + 0.2,
      color: Math.random() > 0.5 ? '#008000' : '#FFD700'
    }));
    
    setParticles(initialParticles);
    
    // Animation loop
    let animationFrameId: number;
    
    const animate = () => {
      setParticles(prev => 
        prev.map(particle => {
          let newX = particle.x + (Math.random() - 0.5) * 2;
          let newY = particle.y + (Math.random() - 0.5) * 2;
          
          // Bounce off edges
          if (newX <= 0 || newX >= window.innerWidth) {
            newX = particle.x;
          }
          
          if (newY <= 0 || newY >= window.innerHeight) {
            newY = particle.y;
          }
          
          return {
            ...particle,
            x: newX,
            y: newY
          };
        })
      );
      
      animationFrameId = requestAnimationFrame(animate);
    };
    
    animationFrameId = requestAnimationFrame(animate);
    
    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return particles;
};