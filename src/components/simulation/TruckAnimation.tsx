import React from 'react';
import { motion } from 'framer-motion';
import { Edge, Node } from '@/lib/algorithms';

interface TruckAnimationProps {
  edge: Edge;
  source: Node;
  target: Node;
}

export const TruckAnimation: React.FC<TruckAnimationProps> = ({ edge, source, target }) => {
  const utilization = edge.flow ? edge.flow / edge.capacity : 0;
  const isCongested = utilization > 0.9;
  
  // Calculate truck count based on flow density
  const numTrucks = Math.max(1, Math.min(8, Math.floor((edge.flow || 0) / 5)));
  
  // Speed is inversely proportional to congestion
  const duration = isCongested ? 10 : 4;
  const trucks = Array.from({ length: numTrucks }).map((_, i) => i);

  // pathKey ensures the animation resets correctly when node coordinates change
  const pathKey = `path-${source.x}-${source.y}-${target.x}-${target.y}`;

  return (
    <g key={pathKey}>
      {trucks.map((i) => {
        const delay = (i * duration) / trucks.length;
        return (
          <motion.g
            key={`${edge.id}-truck-${i}`}
            initial={{ offsetDistance: '0%' }}
            animate={{
              offsetDistance: '100%',
            }}
            transition={{
              duration: duration,
              repeat: Infinity,
              ease: "linear",
              delay: delay
            }}
            style={{
              offsetPath: `path('M ${source.x} ${source.y} L ${target.x} ${target.y}')`,
              offsetRotate: 'auto',
            }}
          >
            {/* Trucks are strictly Blue as requested */}
            <motion.rect
              width="16"
              height="8"
              x="-8"
              y="-4"
              rx="2"
              fill="#3b82f6" 
              className={isCongested ? 'truck-glow' : ''}
              style={{ opacity: 0.9 }}
              animate={{
                scale: isCongested ? [1, 1.15, 1] : 1,
              }}
              transition={{ duration: 0.8, repeat: Infinity }}
            />
            {/* Windshield */}
            <rect
              width="6"
              height="8"
              x="-8"
              y="-4"
              rx="1"
              fill="rgba(255,255,255,0.4)"
            />
          </motion.g>
        );
      })}
    </g>
  );
};
