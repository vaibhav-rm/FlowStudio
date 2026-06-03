import React from 'react';
import { motion } from 'framer-motion';
import { Node, Edge } from '@/lib/algorithms';
import { TruckAnimation } from './TruckAnimation';

interface NetworkGraphProps {
  nodes: Node[];
  edges: Edge[];
  minCutEdges: Edge[];
  isHeatmap: boolean;
  time: number;
}

export const NetworkGraph: React.FC<NetworkGraphProps> = ({ 
  nodes, 
  edges, 
  minCutEdges, 
  isHeatmap, 
  time 
}) => {
  const nodeIcons: Record<Node['type'], string> = {
    'Supplier': '🏢',
    'Factory': '🏭',
    'Warehouse': '📦',
    'Distribution Center': '🚚',
    'Retail Store': '🏪',
  };

  return (
    <div className="relative w-full h-[600px] bg-white/50 rounded-3xl overflow-hidden glass">
      <svg viewBox="0 0 1000 600" className="w-full h-full">
        {/* Paths */}
        {edges.map(edge => {
          const source = nodes.find(n => n.id === edge.source)!;
          const target = nodes.find(n => n.id === edge.target)!;
          const utilization = edge.flow ? edge.flow / edge.capacity : 0;
          const isMinCut = minCutEdges.some(me => me.id === edge.id);
          
          let strokeColor = '#CBD5E1';
          if (isHeatmap) {
            if (utilization > 0.9) strokeColor = '#ef4444';
            else if (utilization > 0.7) strokeColor = '#f97316';
            else if (utilization > 0.4) strokeColor = '#eab308';
            else strokeColor = '#22c55e';
          } else if (isMinCut) {
            strokeColor = '#f43f5e';
          }

          return (
            <g key={edge.id}>
              <motion.line
                x1={source.x}
                y1={source.y}
                x2={target.x}
                y2={target.y}
                stroke={strokeColor}
                strokeWidth={isMinCut ? 6 : 4}
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                className={isMinCut ? 'animate-pulse' : ''}
              />
              <TruckAnimation edge={edge} source={source} target={target} time={time} />
            </g>
          );
        })}

        {/* Nodes */}
        {nodes.map(node => (
          <motion.g
            key={node.id}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            whileHover={{ scale: 1.1 }}
            className="cursor-pointer"
          >
            <circle
              cx={node.x}
              cy={node.y}
              r="25"
              fill={node.type === 'Supplier' ? '#D9F0FF' : node.type === 'Retail Store' ? '#E9E2FF' : '#FAFAFA'}
              className="shadow-sm stroke-slate-200"
              strokeWidth="2"
            />
            <text
              x={node.x}
              y={node.y}
              textAnchor="middle"
              dominantBaseline="central"
              className="text-xl"
            >
              {nodeIcons[node.type]}
            </text>
            <text
              x={node.x}
              y={node.y + 40}
              textAnchor="middle"
              className="text-[10px] font-medium fill-slate-500 uppercase tracking-tighter"
            >
              {node.name}
            </text>
          </motion.g>
        ))}
      </svg>
    </div>
  );
};
