
"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowRight, Activity, Zap, BarChart3, 
  Package, LayoutGrid, Maximize2, Settings2,
  ChevronDown, Layers, Map as MapIcon, HelpCircle,
  Play, RefreshCcw, TrendingUp, Info
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { NetworkGraph } from '@/components/simulation/NetworkGraph';
import { HealthFlower } from '@/components/simulation/HealthFlower';
import { RecommendationsPanel } from '@/components/simulation/RecommendationsPanel';
import { useFlowSimulation } from '@/hooks/use-flow-simulation';
import { Progress } from '@/components/ui/progress';

export default function FlowSenseApp() {
  const [view, setView] = useState<'landing' | 'simulation'>('landing');
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const { 
    nodes, edges, minCutEdges, maxFlow, isHeatmap, setIsHeatmap, 
    updateEdgeCapacity, moveNode, updateNode, addNode, deleteNode,
    setPreviewRecId, previewRecId, autoOptimize, isOptimizing, optimizationProgress,
    optimizationStats, resetNetwork
  } = useFlowSimulation();

  const [selectedNode, setSelectedNode] = useState<any>(null);

  if (!isMounted) return null;

  return (
    <main className="min-h-screen bg-[#f8fafc] selection:bg-primary/20">
      <AnimatePresence mode="wait">
        {view === 'landing' ? (
          <LandingPage key="landing" onStart={() => setView('simulation')} />
        ) : (
          <div key="simulation" className="flex flex-col min-h-screen">
            <SimulationHeader onReset={resetNetwork} />
            
            <div className="flex-1 flex flex-col p-6 lg:p-10 gap-8 max-w-[1800px] mx-auto w-full">
              {/* Main Graph Area - Full Width, No Overlays */}
              <div className="relative w-full">
                <NetworkGraph 
                  nodes={nodes} 
                  edges={edges} 
                  minCutEdges={minCutEdges}
                  isHeatmap={isHeatmap}
                  onMoveNode={moveNode}
                  onSelectNode={setSelectedNode}
                  previewRecId={previewRecId}
                />
                
                {/* Embedded Status Indicators */}
                <div className="absolute top-6 left-6 flex flex-col gap-2 pointer-events-none">
                  <Badge className="bg-white/90 backdrop-blur-md text-slate-600 border-none px-4 py-2 rounded-2xl shadow-xl text-xs font-bold pointer-events-auto">
                    <MapIcon className="w-3 h-3 mr-2" /> Northern Territory Hub
                  </Badge>
                  <div className="flex gap-2">
                    <Badge variant="outline" className="bg-white/60 backdrop-blur-md border-white/60 text-[10px] font-bold uppercase pointer-events-auto">Nodes: {nodes.length}</Badge>
                    <Badge variant="outline" className="bg-white/60 backdrop-blur-md border-white/60 text-[10px] font-bold uppercase pointer-events-auto">Active Routes: {edges.length}</Badge>
                  </div>
                </div>

                {/* Optimization Progress Bar */}
                {isOptimizing && (
                  <div className="absolute inset-x-0 bottom-0 p-8 bg-white/40 backdrop-blur-sm rounded-b-[2.5rem]">
                    <div className="max-w-md mx-auto space-y-2">
                      <div className="flex justify-between text-xs font-bold uppercase text-primary">
                        <span>AI Optimization in Progress...</span>
                        <span>{optimizationProgress}%</span>
                      </div>
                      <Progress value={optimizationProgress} className="h-2" />
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Control Dock - Always Visible */}
              <ControlDock 
                onAutoOptimize={autoOptimize}
                isOptimizing={isOptimizing}
                isHeatmap={isHeatmap}
                onToggleHeatmap={() => setIsHeatmap(!isHeatmap)}
              />

              {/* System Hub - Unified Information Panel Below Graph */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Vitals Column */}
                <Card className="glass p-6 rounded-[2.5rem] border-none shadow-lg">
                  <h3 className="text-sm font-bold mb-6 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-primary" /> Network Health
                  </h3>
                  <div className="flex flex-col items-center">
                    <HealthFlower 
                      efficiency={optimizationStats ? 0.95 : 0.78} 
                      throughput={maxFlow / 150} 
                      delays={optimizationStats ? 0.05 : 0.15} 
                      utilization={0.55} 
                    />
                    <div className="grid grid-cols-2 gap-3 w-full mt-6">
                      <MetricItem label="Throughput" value={maxFlow} />
                      <MetricItem label="Health Score" value={optimizationStats ? "S" : "A"} color="text-emerald-500" />
                      <MetricItem label="Efficiency" value={optimizationStats ? "98%" : "88%"} />
                      <MetricItem label="Active Bottlenecks" value={minCutEdges.length} color={minCutEdges.length > 0 ? "text-rose-500" : "text-emerald-500"} />
                    </div>
                  </div>
                </Card>

                {/* Intelligence Column */}
                <div className="lg:col-span-2 h-full">
                  <RecommendationsPanel 
                    minCutEdges={minCutEdges}
                    onApply={updateEdgeCapacity}
                    onPreview={setPreviewRecId}
                    loading={isOptimizing}
                    optimizationStats={optimizationStats}
                  />
                </div>
              </div>
              
              {/* Detailed Data Accordion (Collapsible) */}
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="analytics" className="border-none">
                  <AccordionTrigger className="glass rounded-[2rem] px-8 py-4 hover:no-underline font-bold text-slate-600">
                    <div className="flex items-center gap-2">
                      <BarChart3 className="w-4 h-4" /> Advanced Simulation Logs & Node Data
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pt-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <Card className="p-6 rounded-3xl border-slate-100 shadow-sm bg-white">
                         <h4 className="text-xs font-bold uppercase text-slate-400 mb-4">Node Registry</h4>
                         <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
                            {nodes.map(node => (
                              <div key={node.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl">
                                <span className="text-sm font-bold text-slate-700">{node.name}</span>
                                <Badge variant="secondary" className="text-[10px]">{node.type}</Badge>
                              </div>
                            ))}
                         </div>
                       </Card>
                       <Card className="p-6 rounded-3xl border-slate-100 shadow-sm bg-white">
                         <h4 className="text-xs font-bold uppercase text-slate-400 mb-4">Flow Optimization Metrics</h4>
                         <div className="p-4 bg-indigo-50 rounded-2xl text-indigo-700 text-xs leading-relaxed">
                           Algorithm: Edmonds-Karp Max Flow <br />
                           Network Topology: Directed Acyclic Graph <br />
                           Detection: BFS-based Residual Graph Augmentation <br />
                           Cut Theory: Min-Cut Theorem
                         </div>
                       </Card>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
}

function MetricItem({ label, value, color = "text-slate-800" }: { label: string, value: string | number, color?: string }) {
  return (
    <div className="p-4 bg-slate-50 rounded-3xl text-center">
      <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">{label}</p>
      <p className={`text-xl font-headline font-bold ${color}`}>{value}</p>
    </div>
  );
}

function SimulationHeader({ onReset }: { onReset: () => void }) {
  return (
    <header className="flex justify-between items-center px-8 py-6 bg-white border-b border-slate-100 sticky top-0 z-50">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
          <Layers className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-xl font-headline font-bold text-slate-900 leading-none mb-1">FlowSense Control Center</h1>
          <p className="text-xs text-slate-500 font-medium">Logistics Simulation Engine v2.4</p>
        </div>
      </div>
      <div className="flex gap-3">
         <div className="hidden sm:flex items-center gap-2 bg-slate-50 px-4 py-2 rounded-2xl border border-slate-100 mr-4">
           <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
           <span className="text-xs font-bold text-slate-600">Simulating Live...</span>
         </div>
         <Button variant="outline" size="sm" className="rounded-xl" onClick={onReset}><RefreshCcw className="w-3 h-3 mr-2" /> Reset View</Button>
         <Button variant="outline" size="icon" className="rounded-xl"><Settings2 className="w-4 h-4" /></Button>
      </div>
    </header>
  );
}

function ControlDock({ onAutoOptimize, isOptimizing, isHeatmap, onToggleHeatmap }: any) {
  return (
    <div className="sticky bottom-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-4xl px-4">
      <Card className="glass p-4 rounded-[2rem] border-none shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Button 
            onClick={onAutoOptimize}
            disabled={isOptimizing}
            className="rounded-2xl px-8 h-12 bg-primary text-white font-bold hover:scale-105 transition-all shadow-lg shadow-primary/20"
          >
            {isOptimizing ? <RefreshCcw className="w-4 h-4 animate-spin mr-2" /> : <Play className="w-4 h-4 mr-2" />}
            {isOptimizing ? "Optimizing..." : "Auto Optimize Network"}
          </Button>
          <Button 
            variant="outline" 
            onClick={onToggleHeatmap}
            className={`rounded-2xl h-12 px-6 font-bold transition-all border-slate-200 ${isHeatmap ? 'bg-indigo-50 text-primary border-primary' : 'bg-white'}`}
          >
            <Activity className="w-4 h-4 mr-2" />
            {isHeatmap ? "Hide Heatmap" : "Show Heatmap"}
          </Button>
        </div>
        
        <div className="flex items-center gap-6 px-4">
          <div className="flex flex-col items-center">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Analysis</span>
            <span className="text-xs font-bold">Real-time</span>
          </div>
          <div className="w-px h-8 bg-slate-200" />
          <div className="flex gap-2">
             <Button size="icon" variant="ghost" className="rounded-full hover:bg-slate-100"><Maximize2 className="w-4 h-4" /></Button>
             <Button size="icon" variant="ghost" className="rounded-full hover:bg-slate-100"><Info className="w-4 h-4" /></Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

function LandingPage({ onStart }: { onStart: () => void }) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.05, filter: 'blur(20px)' }}
      className="relative w-full h-screen flex flex-col items-center justify-center overflow-hidden bg-white"
    >
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-200 via-transparent to-transparent" />
      </div>

      <div className="z-10 text-center px-6 max-w-4xl">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="mb-6 inline-flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-full text-slate-500 text-xs font-bold uppercase tracking-widest"
        >
          <Activity className="w-3 h-3 text-primary" /> System Status: Operational
        </motion.div>
        
        <motion.h1 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-7xl sm:text-9xl font-headline font-bold text-slate-900 tracking-tighter mb-4"
        >
          Flow<span className="text-primary">Sense</span>
        </motion.h1>
        
        <motion.h2 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-xl sm:text-3xl font-light text-slate-500 mb-12 max-w-2xl mx-auto leading-relaxed"
        >
          Visualizing logistics friction with physics-based network intelligence.
        </motion.h2>
        
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <Button 
            onClick={onStart}
            size="lg" 
            className="rounded-full px-16 py-10 text-xl font-headline bg-primary text-primary-foreground hover:scale-105 transition-all shadow-2xl hover:shadow-primary/20 border-none group"
          >
            Launch Hub <ArrowRight className="ml-2 w-6 h-6 group-hover:translate-x-1 transition-transform" />
          </Button>
        </motion.div>
      </div>

      <motion.div 
        className="absolute bottom-12 flex gap-12 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
      >
        <span>Graph Theory</span>
        <span>Min-Cut Detection</span>
        <span>Max-Flow Algorithms</span>
      </motion.div>
    </motion.div>
  );
}

