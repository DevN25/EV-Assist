import { useMemo } from 'react';

const Card = ({ children, className = '', glass = true, noPadding = false }) => {
  // Generate a stable random delay so cards organically drift independently
  const animationDelay = useMemo(() => `${(Math.random() * -15).toFixed(2)}s`, []);
  const animationDuration = useMemo(() => `${(Math.random() * 4 + 8).toFixed(2)}s`, []);

  // Premium iOS Dark Glass (Sheer dark base, heavy blur)
  const base = "transition-all duration-[300ms] will-change-transform transform-gpu";
  const bg = glass 
    ? "bg-black/45" 
    : "bg-[#0A0A0A]";
    
  const padding = noPadding ? "" : "p-6";
  
  return (
    <div 
      className="animate-[floatCard_ease-in-out_infinite] h-full"
      style={{ 
        animationDelay, 
        animationDuration,
        willChange: 'transform' 
      }}
    >
      {/* Outer wrapper provides the padding for the 2px beam edge and holds the massive un-clipped shadow */}
      {/* We apply the hover lift animation here so the laser layer lifts WITH the glass, preventing overlap! */}
      <div className="relative p-[2px] rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.4)] hover:shadow-[0_20px_50px_rgba(0,0,0,0.7),0_10px_20px_rgba(0,0,0,0.5)] group h-full flex flex-col transition-all duration-[400ms] ease-out hover:-translate-y-2">
        
        {/* ISOLATED BEAM WRAPPER: Traps overflow-hidden strictly to prevent scrollbars without breaking the mask */}
        <div className="absolute inset-0 rounded-xl overflow-hidden pointer-events-none">
          {/* MASK LAYER: Strictly creates the 2px cutout. MUST have rounded-xl so the mask curves smoothly! */}
          <div className="absolute inset-0 rounded-xl"
               style={{
                 padding: '2px',
                 WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                 WebkitMaskComposite: 'xor',
                 maskComposite: 'exclude'
               }}
          >
            {/* The Glassy Blue Moving Dot / Line (Optimized gradient and speed for smoothness) */}
            <div className="absolute inset-[-100%] animate-[spin_6s_linear_infinite] opacity-0 group-hover:opacity-100 transition-opacity duration-[400ms]" 
                 style={{ background: 'conic-gradient(from 0deg, transparent 270deg, rgba(59,130,246,1) 360deg)' }}>
            </div>
          </div>
        </div>
        
        {/* ACTUAL CONTENT LAYER: Flex-1 ensures it spans the height. The p-[2px] on the parent reveals the beam behind it. */}
        <div className={`relative flex-1 z-10 rounded-[10px] overflow-hidden ${base} ${bg} ${padding} ${className}`}>
           {/* Directional iOS lighting: Faint perimeter frame only so it doesn't wash out the top laser! */}
           <div className="absolute inset-0 rounded-[10px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05)] pointer-events-none"></div>
           <div className="absolute inset-0 rounded-[10px] bg-gradient-to-b from-white/[0.04] to-transparent pointer-events-none"></div>
           
           {/* Render actual card children */}
           {children}
        </div>
      </div>
    </div>
  );
};

export default Card;
