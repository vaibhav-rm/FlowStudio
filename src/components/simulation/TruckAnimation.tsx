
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
  const isCongested = utilization > 0.8;
  const numTrucks = Math.max(1, Math.min(10, Math.floor((edge.flow || 0) / 4)));
  
  // Logistics physics: speed depends on congestion and capacity
  const duration = isCongested ? 12 : 5;
  const trucks = Array.from({ length: numTrucks }).map((_, i) => i);

  // Key derived from coordinates ensures animation path string is re-evaluated and reset on move
  const pathKey = `path-${source.x}-${source.y}-${target.x}-${target.y}-${edge.id}`;

  return (
    <g key={pathKey}>
      {trucks.map((i) => {
        const delay = (i * duration) / trucks.length;
        return (
          <motion.g
            key={`${edge.id}-truck-${i}-${pathKey}`}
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
            <motion.rect
              width="14"
              height="7"
              x="-7"
              y="-3.5"
              rx="1.5"
              fill={isCongested ? '#f43f5e' : '#3b82f6'}
              className={isCongested ? 'truck-glow' : ''}
              style={{ opacity: 0.95 }}
              animate={{
                scale: isCongested ? [1, 1.1, 1] : 1,
              }}
              transition={{ duration: 1, repeat: Infinity }}
            />
            <rect
              width="6"
              height="7"
              x="-7"
              y="-3.5"
              rx="1"
              fill="rgba(255,255,255,0.4)"
            />
          </motion.g>
        );
      })}
    </g>
  );
};
