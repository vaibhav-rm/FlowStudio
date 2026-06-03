import React from 'react';
import { motion } from 'framer-motion';

interface HealthFlowerProps {
  efficiency: number; // 0 to 1
  throughput: number;
  delays: number;
  utilization: number;
}

export const HealthFlower: React.FC<HealthFlowerProps> = ({ 
  efficiency, 
  throughput, 
  delays, 
  utilization 
}) => {
  const petals = [
    { label: 'Throughput', value: throughput, color: '#D9F0FF' },
    { label: 'Speed', value: 1 - delays, color: '#E9E2FF' },
    { label: 'Utilization', value: utilization, color: '#DFF7E3' },
    { label: 'Capacity', value: efficiency, color: '#FFF7D6' },
    { label: 'Reliability', value: 0.9, color: '#FFE6D8' },
  ];

  return (
    <div className="relative w-48 h-48 flex items-center justify-center">
      <svg viewBox="0 0 200 200" className="w-full h-full">
        {petals.map((petal, i) => {
          const angle = (i * 360) / petals.length;
          const scale = 0.4 + petal.value * 0.6;
          return (
            <motion.path
              key={petal.label}
              d="M100,100 Q140,40 100,20 Q60,40 100,100"
              fill={petal.color}
              initial={false}
              animate={{
                rotate: angle,
                scale: scale,
                opacity: 0.7 + petal.value * 0.3
              }}
              transition={{ type: 'spring', stiffness: 50 }}
              style={{ originX: '100px', originY: '100px' }}
            />
          );
        })}
        <circle cx="100" cy="100" r="15" fill="#FAFAFA" className="shadow-sm" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Health</span>
        <span className="text-lg font-bold">{Math.round(efficiency * 100)}%</span>
      </div>
    </div>
  );
};
