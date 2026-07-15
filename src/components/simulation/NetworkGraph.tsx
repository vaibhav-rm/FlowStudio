'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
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
  dijkstraPath?: string[] | null;
  ekPath?: string[] | null;
  mstEdges?: Edge[] | null;
}

export const NetworkGraph: React.FC<NetworkGraphProps> = ({
  nodes,
  edges,
  minCutEdges,
  isHeatmap,
  onMoveNode,
  onSelectNode,
  previewRecId,
  dijkstraPath = null,
  ekPath = null,
  mstEdges = null,
}) => {
  const containerRef = useRef<SVGSVGElement>(null);
  const [isClient, setIsClient] = useState(false);
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const draggingNodeIdRef = useRef<string | null>(null);
  const dragOffsetRef = useRef({ x: 0, y: 0 });
  // Track whether a drag actually moved, so click still fires if no movement
  const didMoveDuringDrag = useRef(false);

  useEffect(() => { setIsClient(true); }, []);

  /** Convert screen px → SVG viewBox coordinates */
  const screenToSVG = useCallback((clientX: number, clientY: number) => {
    if (!containerRef.current) return null;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 1000;
    const y = ((clientY - rect.top) / rect.height) * 700;
    return {
      x: Math.max(10, Math.min(990, x)),
      y: Math.max(10, Math.min(690, y)),
    };
  }, []);

  const nodeIcons: Record<Node['type'], string> = {
    Supplier: '🚢', Factory: '🏗️', Warehouse: '🏢',
    'Distribution Center': '📦', 'Retail Store': '🏪',
  };
  const nodeColors: Record<Node['type'], string> = {
    Supplier: 'bg-sky-100 border-sky-200',
    Factory: 'bg-amber-100 border-amber-200',
    Warehouse: 'bg-indigo-100 border-indigo-200',
    'Distribution Center': 'bg-emerald-100 border-emerald-200',
    'Retail Store': 'bg-rose-100 border-rose-200',
  };

  if (!isClient) return <div className="w-full h-[700px] bg-slate-50 rounded-[3rem] animate-pulse" />;

  return (
    <div className="relative w-full h-[700px] bg-[#f0f4f8] rounded-[3.5rem] overflow-hidden shadow-2xl border border-white/60 ring-1 ring-slate-300/50"
      style={{ cursor: draggingNodeId ? 'grabbing' : 'default' }}
    >
      {/* Map background */}
      <div className="absolute inset-0 z-0">
        <Image
          src="https://c8.alamy.com/comp/RTHD8G/dresden-germany-printable-street-map-in-classic-style-colors-with-all-relevant-motorways-roads-and-railways-use-this-map-for-any-kind-of-digital-in-RTHD8G.jpg"
          alt="Dresden Street Map" fill
          className="object-cover opacity-80"
          data-ai-hint="street map city" priority
        />
        <div className="absolute inset-0 bg-white/10" />
      </div>

      <TerrainBackground />

      <svg
        ref={containerRef}
        viewBox="0 0 1000 700"
        className="w-full h-full relative z-10"
        style={{ userSelect: 'none' }}
      >
        {/* SVG filter defs for heatmap glow */}
        <defs>
          <filter id="edge-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="label-shadow" x="-10%" y="-30%" width="120%" height="160%">
            <feDropShadow dx="0" dy="1" stdDeviation="2" floodOpacity="0.25" />
          </filter>
        </defs>

        {/* ── Edges ─────────────────────────────────────────────────── */}
        {edges.map(edge => {
          const source = nodes.find(n => n.id === edge.source);
          const target = nodes.find(n => n.id === edge.target);
          if (!source || !target) return null;

          const utilization = edge.flow != null && edge.capacity > 0
            ? edge.flow / edge.capacity : 0;
          const isCongested = utilization > 0.98;
          const isMinCut = minCutEdges.some(me => me.id === edge.id);
          const isPreviewed = previewRecId === edge.id;

          const isDijkstraEdge = dijkstraPath && (() => {
            const sIdx = dijkstraPath.indexOf(edge.source);
            const tIdx = dijkstraPath.indexOf(edge.target);
            return sIdx !== -1 && tIdx !== -1 && tIdx === sIdx + 1;
          })();

          const isEkEdge = ekPath && (() => {
            const sIdx = ekPath.indexOf(edge.source);
            const tIdx = ekPath.indexOf(edge.target);
            return sIdx !== -1 && tIdx !== -1 && tIdx === sIdx + 1;
          })();

          const isMstEdge = mstEdges && mstEdges.some(e => e.id === edge.id);

          let strokeColor = '#94a3b8';
          if (isMstEdge) {
            strokeColor = '#eab308'; // Amber/Gold for MST backbone
          } else if (isEkEdge) {
            strokeColor = '#06b6d4'; // Cyan for Edmonds-Karp route
          } else if (isDijkstraEdge) {
            strokeColor = '#a855f7'; // Purple for Dijkstra route
          } else if (isHeatmap) {
            if (utilization > 0.9)       strokeColor = '#ef4444';
            else if (utilization > 0.7)  strokeColor = '#f59e0b';
            else if (utilization > 0.4)  strokeColor = '#22c55e';
            else                          strokeColor = '#3b82f6';
          } else if (isMinCut || isCongested) {
            strokeColor = '#ef4444';
          } else if (isPreviewed) {
            strokeColor = '#3b82f6';
          }

          const mainWidth  = isMstEdge ? 8 : isEkEdge ? 8 : isDijkstraEdge ? 8 : isHeatmap ? 10 : isMinCut ? 6 : isPreviewed ? 7 : 3.5;
          const mainOpacity = isMstEdge ? 0.95 : isEkEdge ? 0.95 : isDijkstraEdge ? 0.95 : isHeatmap ? 0.92 : isMinCut ? 0.9 : 0.55;

          const midX = (source.x + target.x) / 2;
          const midY = (source.y + target.y) / 2;
          const pct  = Math.round(utilization * 100);

          // Heatmap label color
          const labelBg = strokeColor;

          return (
            <g key={`edge-layer-${edge.id}`}>
              {/* White underline for contrast against map */}
              {(isHeatmap || isMinCut || isDijkstraEdge || isEkEdge || isMstEdge) && (
                <line
                  x1={source.x} y1={source.y} x2={target.x} y2={target.y}
                  stroke="white" strokeWidth={isHeatmap ? mainWidth + 8 : mainWidth + 4}
                  strokeLinecap="round" opacity={0.75}
                  style={{ transition: 'all 0.35s ease' }}
                />
              )}

              {/* Soft glow halo */}
              {(isHeatmap || isDijkstraEdge || isEkEdge || isMstEdge) && (
                <line
                  x1={source.x} y1={source.y} x2={target.x} y2={target.y}
                  stroke={strokeColor} strokeWidth={mainWidth + (isDijkstraEdge || isEkEdge || isMstEdge ? 16 : 14)}
                  strokeLinecap="round" opacity={isDijkstraEdge || isEkEdge || isMstEdge ? 0.35 : 0.22}
                  filter="url(#edge-glow)"
                  style={{ transition: 'all 0.35s ease' }}
                />
              )}

              {/* Main colored stroke */}
              <line
                x1={source.x} y1={source.y} x2={target.x} y2={target.y}
                stroke={strokeColor}
                strokeWidth={mainWidth}
                strokeLinecap="round"
                strokeOpacity={mainOpacity}
                className={isMstEdge ? 'mst-backbone-line' : (isMinCut && !isHeatmap && !isDijkstraEdge) ? 'animate-pulse' : ''}
                style={{ transition: 'stroke 0.35s ease, stroke-width 0.35s ease, stroke-opacity 0.35s ease' }}
              />

              {/* Trucks */}
              <TruckAnimation edge={edge} source={source} target={target} />

              {/* Utilization pill label — only in heatmap mode */}
              {isHeatmap && (
                <g transform={`translate(${midX},${midY})`} style={{ pointerEvents: 'none' }}>
                  <rect x="-22" y="-11" width="44" height="22" rx="11"
                    fill={labelBg} opacity={0.95} filter="url(#label-shadow)"
                  />
                  <text textAnchor="middle" dominantBaseline="middle"
                    style={{ fontSize: '10px', fontWeight: 800, fill: 'white',
                      fontFamily: 'Sora, sans-serif', letterSpacing: '0.03em' }}
                  >
                    {pct}%
                  </text>
                </g>
              )}

              {/* Min-cut badge — non-heatmap mode */}
              {isMinCut && !isHeatmap && (
                <g transform={`translate(${midX},${midY})`} style={{ pointerEvents: 'none' }}>
                  <rect x="-20" y="-10" width="40" height="20" rx="10"
                    fill="#ef4444" opacity={0.9}
                  />
                  <text textAnchor="middle" dominantBaseline="middle"
                    style={{ fontSize: '9px', fontWeight: 800, fill: 'white',
                      fontFamily: 'Sora, sans-serif' }}
                  >
                    FULL
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {/* ── Nodes ─────────────────────────────────────────────────── */}
        <AnimatePresence>
          {nodes.map(node => (
            <motion.g
              key={`node-group-${node.id}`}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ x: node.x, y: node.y, scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{
                default: { type: 'spring', stiffness: 400, damping: 35 },
                x: { duration: 0 },
                y: { duration: 0 },
                opacity: { duration: 0.2 }
              }}
              style={{ cursor: draggingNodeId === node.id ? 'grabbing' : 'grab', touchAction: 'none' }}
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                try {
                  e.currentTarget.setPointerCapture(e.pointerId);
                } catch (err) {}
                setDraggingNodeId(node.id);
                draggingNodeIdRef.current = node.id;
                didMoveDuringDrag.current = false;
                const coords = screenToSVG(e.clientX, e.clientY);
                if (coords) {
                  dragOffsetRef.current = {
                    x: coords.x - node.x,
                    y: coords.y - node.y
                  };
                }
              }}
              onPointerMove={(e) => {
                if (draggingNodeIdRef.current !== node.id) return;
                e.stopPropagation();
                didMoveDuringDrag.current = true;
                const coords = screenToSVG(e.clientX, e.clientY);
                if (coords) {
                  onMoveNode(
                    node.id, 
                    coords.x - dragOffsetRef.current.x, 
                    coords.y - dragOffsetRef.current.y
                  );
                }
              }}
              onPointerUp={(e) => {
                if (draggingNodeIdRef.current !== node.id) return;
                e.stopPropagation();
                try {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                } catch (err) {}
                setDraggingNodeId(null);
                draggingNodeIdRef.current = null;
                if (!didMoveDuringDrag.current) {
                  onSelectNode(node);
                }
              }}
              onPointerCancel={(e) => {
                if (draggingNodeIdRef.current !== node.id) return;
                e.stopPropagation();
                try {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                } catch (err) {}
                setDraggingNodeId(null);
                draggingNodeIdRef.current = null;
              }}
            >
              {(() => {
                const isDijkstraNode = dijkstraPath && dijkstraPath.includes(node.id);
                const isEkNode = ekPath && ekPath.includes(node.id);
                const isMstNode = mstEdges && mstEdges.length > 0;
                let nodeStroke = '#e2e8f0';
                let strokeWidth = '2';
                let shadowClass = 'node-shadow';
                if (isMstNode) {
                  nodeStroke = '#eab308';
                  strokeWidth = '4';
                  shadowClass = 'node-shadow-mst';
                } else if (isEkNode) {
                  nodeStroke = '#06b6d4';
                  strokeWidth = '4';
                  shadowClass = 'node-shadow-ek';
                } else if (isDijkstraNode) {
                  nodeStroke = '#a855f7';
                  strokeWidth = '4';
                  shadowClass = 'node-shadow-dijkstra';
                }
                return (
                  <motion.circle
                    r="34"
                    fill="white"
                    stroke={nodeStroke}
                    strokeWidth={strokeWidth}
                    className={shadowClass}
                    whileHover={{ r: 37, stroke: isEkNode ? '#06b6d4' : isDijkstraNode ? '#a855f7' : isMstNode ? '#eab308' : 'hsl(var(--primary))' }}
                    whileTap={{ scale: 0.94 }}
                  />
                );
              })()}
              <foreignObject x="-32" y="-32" width="64" height="64" className="pointer-events-none">
                <div className={`w-full h-full rounded-full flex items-center justify-center text-3xl ${nodeColors[node.type]} border-2 shadow-inner`}>
                  {nodeIcons[node.type]}
                </div>
              </foreignObject>
              {/* Node name label with white outline for legibility */}
              <text
                y="54"
                textAnchor="middle"
                paintOrder="stroke fill"
                stroke="white"
                strokeWidth="4"
                strokeLinejoin="round"
                style={{
                  fontSize: '9px',
                  fontWeight: 700,
                  fill: '#0f172a',
                  fontFamily: 'Sora, sans-serif',
                  textTransform: 'uppercase',
                  letterSpacing: '0.07em',
                  pointerEvents: 'none',
                }}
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
