export const BackgroundLayer = () => {
  const baseOpacity = 'opacity-[0.03]';
  const sweepOpacity = 'opacity-60';

  // Premium Hexagon / Honeycomb pattern
  const hexPattern = `url("data:image/svg+xml,%3Csvg width='60' height='103.92' viewBox='0 0 60 103.92' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0 v 17.32 l 30 17.32 v 34.64 l -30 17.32 v 17.32 M30 17.32 l -30 17.32 v 34.64 l 30 17.32' stroke='white' stroke-width='1.5' fill='none' /%3E%3C/svg%3E")`;

  return (
    <div className="fixed inset-0 z-[-1] overflow-hidden pointer-events-none bg-black transform-gpu will-change-transform">

      {/* Layer 1: Static Base Pattern (Extremely subtle now, drifting very slowly) */}
      <div className={`absolute inset-0 transition-opacity duration-700 animate-scroll-bg-slow ${baseOpacity} z-0`}
           style={{
             backgroundImage: hexPattern,
             backgroundSize: '80px 138.56px'
           }}>
      </div>

      {/* Layer 2: The "Lightning" Intelligence Effect
          We use a CSS mask of the exact same hex grid, drifting synchronously with the background.
      */}
      <div className="absolute inset-0 animate-scroll-bg-slow z-0"
           style={{
             WebkitMaskImage: hexPattern,
             WebkitMaskSize: '80px 138.56px',
             maskImage: hexPattern,
             maskSize: '80px 138.56px'
           }}>
           
           {/* MASKED Ambient Drifts: Extremely subtle, muted, and slow movement that illuminates the pattern borders faintly */}
           <div className="absolute -top-[20%] -left-[10%] w-[70vw] h-[70vw] rounded-full bg-[#3b82f6]/20 blur-[150px] opacity-40" style={{ animation: 'ambientDrift1 50s ease-in-out infinite' }}></div>
           <div className="absolute top-[40%] -right-[20%] w-[60vw] h-[60vw] rounded-full bg-[#22d3ee]/15 blur-[150px] opacity-30" style={{ animation: 'ambientDrift2 60s ease-in-out infinite' }}></div>
           <div className="absolute -bottom-[30%] left-[20%] w-[80vw] h-[80vw] rounded-full bg-[#3b82f6]/10 blur-[180px] opacity-30" style={{ animation: 'ambientDrift3 70s ease-in-out infinite' }}></div>

           {/* Primary Lightning (Diagonal zip) */}
           <div className={`absolute top-[-50%] left-[-50%] w-[10%] h-[200%] bg-gradient-to-r from-transparent via-primary to-transparent blur-[2px] transform rotate-45 animate-[lightningSweep_12s_ease-out_infinite] ${sweepOpacity}`}></div>
           
           {/* Secondary Lightning (Opposite diagonal, cyan, delayed) */}
           <div className={`absolute top-[-50%] right-[-50%] w-[10%] h-[200%] bg-gradient-to-l from-transparent via-secondary to-transparent blur-[2px] transform -rotate-45 animate-[lightningSweep_16s_ease-out_infinite_2s] ${sweepOpacity}`}></div>
           
           {/* Third Lightning (Horizontal burst) */}
           <div className={`absolute top-[60%] left-[-50%] w-[15%] h-[300px] bg-gradient-to-r from-transparent via-primary/80 to-transparent blur-[4px] animate-[lightningSweep_22s_ease-out_infinite_5s] ${sweepOpacity}`}></div>
      </div>

    </div>
  );
};
