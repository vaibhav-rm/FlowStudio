import React from 'react';
import { motion } from 'framer-motion';
import { Edge, Node } from '@/lib/algorithms';

interface TruckAnimationProps {
  edge: Edge;
  source: Node;
  target: Node;
  time: number;
}

export const TruckAnimation: React.FC<TruckAnimationProps> = ({ edge, source, target, time }) => {
  const utilization = edge.flow ? edge.flow / edge.capacity : 0;
  const isCongested = utilization > 0.8;
  const numTrucks = Math.max(1, Math.floor(edge.flow || 0 / 5));
  
  // Create unique offsets for multiple trucks on the same path
  const trucks = Array.from({ length: Math.min(numTrucks, 8) }).map((_, i) => i);

  return (
    <>
      {trucks.map((i) => (
        <motion.circle
          key={`${edge.id}-truck-${i}`}
          r={isCongested ? 4 : 3}
          fill={isCongested ? '#FFE6D8' : '#D9F0FF'}
          className={isCongested ? 'truck-glow stroke-orange-400' : 'stroke-blue-400'}
          strokeWidth="1"
          initial={{ offsetDistance: `${(i * 100) / trucks.length}%` }}
          animate={{
            offsetDistance: '100%',
          }}
          transition={{
            duration: isCongested ? 10 : 4,
            repeat: Infinity,
            ease: "linear",
            delay: (i * 2) / trucks.length
          }}
          style={{
            offsetPath: `path('M ${source.x} ${source.y} L ${target.x} ${target.y}')`,
            offsetRotate: 'auto',
          }}
        />
      ))}
    </>
  );
};
