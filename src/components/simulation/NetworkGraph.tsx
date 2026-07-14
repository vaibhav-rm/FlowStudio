'use client';

import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Node, Edge } from '@/lib/algorithms';
import { TruckAnimation } from './TruckAnimation';
import { TerrainBackground } from './TerrainBackground';
import Image from 'next/image';

interface NetworkGraphProps {
  nodes: Node[];
  edges: Edge[];
  minCutEdges: Edge[];
  isHeatmap: boolean;
  onMoveNode: (id: string, x: number, y: number) => void;
  onSelectNode: (node: Node) => void;
  previewRecId: string | null;
}

export const NetworkGraph: React.FC<NetworkGraphProps> = ({ 
  nodes, 
  edges, 
  minCutEdges, 
  isHeatmap, 
  onMoveNode,
  onSelectNode,
  previewRecId
}) => {
  const containerRef = useRef<SVGSVGElement>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const nodeIcons: Record<Node['type'], string> = {
    'Supplier': '🚢',
    'Factory': '🏗️',
    'Warehouse': '🏢',
    'Distribution Center': '📦',
    'Retail Store': '🏪',
  };

  const nodeColors: Record<Node['type'], string> = {
    'Supplier': 'bg-sky-100 border-sky-200 text-sky-600',
    'Factory': 'bg-amber-100 border-amber-200 text-amber-600',
    'Warehouse': 'bg-indigo-100 border-indigo-200 text-indigo-600',
    'Distribution Center': 'bg-emerald-100 border-emerald-200 text-emerald-600',
    'Retail Store': 'bg-rose-100 border-rose-200 text-rose-600',
  };

  if (!isClient) return <div className="w-full h-[700px] bg-slate-50 rounded-[3rem] animate-pulse" />;

  const handleDrag = (nodeId: string, info: any) => {
    if (!containerRef.current) return;
    
    const svg = containerRef.current;
    const point = svg.createSVGPoint();
    point.x = info.point.x;
    point.y = info.point.y;

    const cursorPoint = point.matrixTransform(svg.getScreenCTM()?.inverse());
    
    if (cursorPoint) {
      const constrainedX = Math.max(40, Math.min(960, cursorPoint.x));
      const constrainedY = Math.max(40, Math.min(660, cursorPoint.y));
      onMoveNode(nodeId, constrainedX, constrainedY);
    }
  };

  return (
    <div className="relative w-full h-[700px] bg-[#f0f4f8] rounded-[3.5rem] overflow-hidden shadow-2xl border border-white/60 ring-1 ring-slate-300/50">
      <div className="absolute inset-0 z-0">
        <Image 
          src="https://c8.alamy.com/comp/RTHD8G/dresden-germany-printable-street-map-in-classic-style-colors-with-all-relevant-motorways-roads-and-railways-use-this-map-for-any-kind-of-digital-in-RTHD8G.jpg" 
          alt="Dresden Street Map"
          fill
          className="object-cover opacity-80"
          data-ai-hint="street map city"
          priority
        />
        <div className="absolute inset-0 bg-white/10" />
      </div>
      
      <TerrainBackground />
      
      <svg 
        ref={containerRef}
        viewBox="0 0 1000 700" 
        className="w-full h-full relative z-10"
      >
        <AnimatePresence>
          {/* Edges */}
          {edges.map(edge => {
            const source = nodes.find(n => n.id === edge.source);
            const target = nodes.find(n => n.id === edge.target);
            if (!source || !target) return null;

            const utilization = edge.flow ? edge.flow / edge.capacity : 0;
            const isCongested = utilization > 0.8;
            const isMinCut = minCutEdges.some(me => me.id === edge.id);
            const isPreviewed = previewRecId === edge.id;
            
            let strokeColor = '#94a3b8';
            if (isHeatmap) {
              if (utilization > 0.9) strokeColor = '#f43f5e';
              else if (utilization > 0.7) strokeColor = '#f59e0b';
              else if (utilization > 0.4) strokeColor = '#10b981';
              else strokeColor = '#3b82f6';
            } else if (isMinCut || isCongested) {
              strokeColor = '#f43f5e';
            } else if (isPreviewed) {
              strokeColor = '#3b82f6';
            }

            return (
              <motion.g 
                key={`edge-group-${edge.id}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <motion.line
                  x1={source.x}
                  y1={source.y}
                  x2={target.x}
                  y2={target.y}
                  stroke={strokeColor}
                  strokeWidth={isMinCut ? 6 : (isPreviewed ? 8 : 4)}
                  strokeLinecap="round"
                  strokeOpacity={isMinCut ? 0.9 : 0.6}
                  initial={false}
                  animate={{ 
                    x1: source.x,
                    y1: source.y,
                    x2: target.x,
                    y2: target.y,
                    stroke: strokeColor,
                    strokeWidth: isMinCut ? 6 : (isPreviewed ? 8 : 4),
                    opacity: isPreviewed ? 0.8 : 1
                  }}
                  transition={{ type: 'spring', stiffness: 400, damping: 40, mass: 0.1 }}
                  className={isMinCut ? 'animate-pulse' : ''}
                />
                <TruckAnimation edge={edge} source={source} target={target} />
              </motion.g>
            );
          })}

          {/* Nodes */}
          {nodes.map(node => (
            <motion.g
              key={`node-group-${node.id}`}
              drag
              dragMomentum={false}
              dragElastic={0}
              onDrag={(e, info) => handleDrag(node.id, info)}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ x: node.x, y: node.y, scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ 
                type: 'spring', 
                stiffness: 500, 
                damping: 40, 
                mass: 0.1,
                opacity: { duration: 0.2 }
              }}
              className="cursor-grab active:cursor-grabbing"
              onClick={(e) => {
                e.stopPropagation();
                onSelectNode(node);
              }}
            >
              <motion.circle
                r="30"
                fill="white"
                className="node-shadow stroke-slate-200"
                strokeWidth="2"
                whileHover={{ scale: 1.1, stroke: 'hsl(var(--primary))' }}
                whileTap={{ scale: 0.95 }}
              />
              <foreignObject x="-30" y="-30" width="60" height="60" className="pointer-events-none">
                <div className={`w-full h-full rounded-full flex items-center justify-center text-2xl ${nodeColors[node.type]} border-2 shadow-inner transition-transform group-hover:scale-110`}>
                  {nodeIcons[node.type]}
                </div>
              </foreignObject>
              <text
                y="48"
                textAnchor="middle"
                className="text-[10px] font-bold fill-slate-800 uppercase tracking-widest pointer-events-none drop-shadow-sm font-headline"
              >
                {node.name}
              </text>
            </motion.g>
          ))}
        </AnimatePresence>
      </svg>
    </div>
  );
};
