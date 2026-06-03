import React from 'react';

export const TerrainBackground: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none opacity-20 select-none">
      <svg width="100%" height="100%" viewBox="0 0 1000 700" preserveAspectRatio="xMidYMid slice">
        {/* Terrain Contours */}
        <path d="M0,100 Q200,80 400,150 T800,100 T1000,120" className="terrain-contour text-slate-400" />
        <path d="M0,250 Q250,280 500,200 T1000,250" className="terrain-contour text-slate-400" />
        <path d="M0,450 Q300,400 600,480 T1000,420" className="terrain-contour text-slate-400" />
        <path d="M0,600 Q200,650 400,580 T800,620 T1000,600" className="terrain-contour text-slate-400" />

        {/* River */}
        <path 
          d="M300,0 Q350,200 280,400 T320,700" 
          fill="none" 
          stroke="#dbeafe" 
          strokeWidth="30" 
          strokeLinecap="round" 
          opacity="0.5"
        />

        {/* Road Grid Hints */}
        <line x1="150" y1="0" x2="150" y2="700" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="5,5" />
        <line x1="850" y1="0" x2="850" y2="700" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="5,5" />
        <line x1="0" y1="350" x2="1000" y2="350" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="5,5" />

        {/* Hills (Subtle Blobs) */}
        <circle cx="200" cy="150" r="100" fill="#f1f5f9" />
        <circle cx="750" cy="550" r="120" fill="#f1f5f9" />
        <circle cx="500" cy="400" r="80" fill="#f1f5f9" opacity="0.5" />
      </svg>
    </div>
  );
};
