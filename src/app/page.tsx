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
    nodes, edges, minCutEdges, maxFlow, efficiencyGap, theoreticalPotential,
    isHeatmap, setIsHeatmap, updateEdgeCapacity, moveNode, 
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
              {/* Main Graph Area */}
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
                    <MapIcon className="w-3 h-3 mr-2" /> Global Logistics Grid
                  </Badge>
                  <div className="flex gap-2">
                    <Badge variant="outline" className="bg-white/60 backdrop-blur-md border-white/60 text-[10px] font-bold uppercase pointer-events-auto">Nodes: {nodes.length}</Badge>
                    <Badge variant="outline" className="bg-white/60 backdrop-blur-md border-white/60 text-[10px] font-bold uppercase pointer-events-auto">Routes: {edges.length}</Badge>
                  </div>
                </div>

                {/* Optimization Overlay */}
                {isOptimizing && (
                  <div className="absolute inset-0 z-40 bg-white/10 backdrop-blur-[2px] rounded-[2.5rem] flex items-end p-12">
                    <motion.div 
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      className="w-full max-w-xl mx-auto glass p-8 rounded-[2rem] shadow-2xl"
                    >
                      <div className="flex justify-between text-xs font-bold uppercase text-primary mb-3">
                        <span className="flex items-center gap-2"><RefreshCcw className="w-3 h-3 animate-spin" /> AI Optimization...</span>
                        <span>{optimizationProgress}%</span>
                      </div>
                      <Progress value={optimizationProgress} className="h-3 rounded-full" />
                      <p className="text-[10px] text-slate-400 mt-3 font-medium uppercase tracking-widest text-center">Reconfiguring high-friction delivery paths</p>
                    </motion.div>
                  </div>
                )}
              </div>

              {/* Bottom Control Dock */}
              <ControlDock 
                onAutoOptimize={autoOptimize}
                isOptimizing={isOptimizing}
                isHeatmap={isHeatmap}
                onToggleHeatmap={() => setIsHeatmap(!isHeatmap)}
              />

              {/* System Hub */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Vitals Column */}
                <Card className="glass p-8 rounded-[2.5rem] border-none shadow-lg bg-white/80">
                  <h3 className="text-sm font-bold mb-8 flex items-center gap-2 uppercase tracking-widest text-slate-400">
                    <Activity className="w-4 h-4 text-primary" /> Network Vitals
                  </h3>
                  <div className="flex flex-col items-center">
                    <HealthFlower 
                      efficiency={1 - (efficiencyGap / theoreticalPotential)} 
                      throughput={maxFlow / theoreticalPotential} 
                      delays={minCutEdges.length > 2 ? 0.3 : 0.05} 
                      utilization={0.6} 
                    />
                    
                    <div className="grid grid-cols-2 gap-4 w-full mt-10">
                      <MetricItem label="Throughput" value={maxFlow} suffix=" units/hr" />
                      <MetricItem 
                        label="Efficiency Gap" 
                        value={efficiencyGap} 
                        color={efficiencyGap > 20 ? "text-rose-500" : "text-emerald-500"} 
                        suffix=" units"
                      />
                      <MetricItem label="Potential" value={theoreticalPotential} suffix=" units" />
                      <MetricItem label="Bottlenecks" value={minCutEdges.length} color={minCutEdges.length > 0 ? "text-amber-500" : "text-emerald-500"} />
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
              
              {/* Detailed Data Accordion */}
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="analytics" className="border-none">
                  <AccordionTrigger className="glass rounded-[2rem] px-8 py-5 hover:no-underline font-bold text-slate-600 shadow-sm">
                    <div className="flex items-center gap-3">
                      <BarChart3 className="w-5 h-5 text-primary" /> 
                      <span className="tracking-tight">Simulation Engine Logs & Deep Analytics</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pt-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                       <Card className="p-8 rounded-[2rem] border-slate-100 shadow-sm bg-white">
                         <h4 className="text-[10px] font-bold uppercase text-slate-400 mb-6 tracking-[0.2em]">Node Registry</h4>
                         <div className="space-y-3 max-h-[350px] overflow-y-auto pr-4 custom-scrollbar">
                            {nodes.map(node => (
                              <div key={node.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100/50">
                                <div className="flex items-center gap-3">
                                  <span className="text-xl">
                                    {node.type === 'Supplier' ? '🚢' : node.type === 'Factory' ? '🏗️' : node.type === 'Warehouse' ? '🏢' : node.type === 'Distribution Center' ? '📦' : '🏪'}
                                  </span>
                                  <span className="text-sm font-bold text-slate-700">{node.name}</span>
                                </div>
                                <Badge variant="secondary" className="text-[9px] font-bold uppercase py-1">{node.type}</Badge>
                              </div>
                            ))}
                         </div>
                       </Card>
                       <Card className="p-8 rounded-[2rem] border-slate-100 shadow-sm bg-white">
                         <h4 className="text-[10px] font-bold uppercase text-slate-400 mb-6 tracking-[0.2em]">Flow Theory Details</h4>
                         <div className="space-y-4">
                           <div className="p-5 bg-indigo-50/50 rounded-2xl border border-indigo-100/50">
                             <p className="text-[10px] font-bold text-indigo-400 uppercase mb-2">Algorithm</p>
                             <p className="text-xs font-medium text-indigo-900 leading-relaxed">
                               Edmonds-Karp implementation of the Ford-Fulkerson method. Finding augmenting paths via BFS to guarantee polynomial time complexity O(VE²).
                             </p>
                           </div>
                           <div className="p-5 bg-emerald-50/50 rounded-2xl border border-emerald-100/50">
                             <p className="text-[10px] font-bold text-emerald-400 uppercase mb-2">Min-Cut Theorem</p>
                             <p className="text-xs font-medium text-emerald-900 leading-relaxed">
                               The value of the maximum flow is equal to the capacity of the minimum cut. Detected bottlenecks represent the bottleneck of the entire topology.
                             </p>
                           </div>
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

function MetricItem({ label, value, color = "text-slate-800", suffix = "" }: { label: string, value: string | number, color?: string, suffix?: string }) {
  return (
    <div className="p-5 bg-slate-50/80 rounded-[1.75rem] border border-slate-100/50">
      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2">{label}</p>
      <p className={`text-2xl font-headline font-bold ${color}`}>
        {value}<span className="text-xs font-medium ml-1 text-slate-400">{suffix}</span>
      </p>
    </div>
  );
}

function SimulationHeader({ onReset }: { onReset: () => void }) {
  return (
    <header className="flex justify-between items-center px-10 py-6 bg-white border-b border-slate-100 sticky top-0 z-50">
      <div className="flex items-center gap-5">
        <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center text-white shadow-xl shadow-primary/20 rotate-3">
          <Layers className="w-7 h-7" />
        </div>
        <div>
          <h1 className="text-2xl font-headline font-bold text-slate-900 leading-none mb-1 tracking-tight">FlowSense <span className="text-primary">Studio</span></h1>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">Logistics Intelligence Hub</p>
        </div>
      </div>
      <div className="flex gap-4">
         <div className="hidden md:flex items-center gap-3 bg-slate-50 px-5 py-2.5 rounded-2xl border border-slate-100">
           <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
           <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">Engine: Active</span>
         </div>
         <Button variant="outline" size="sm" className="rounded-xl px-5 h-11 font-bold border-slate-200" onClick={onReset}><RefreshCcw className="w-4 h-4 mr-2" /> Reset Grid</Button>
         <Button variant="secondary" size="icon" className="rounded-xl w-11 h-11"><Settings2 className="w-5 h-5" /></Button>
      </div>
    </header>
  );
}

function ControlDock({ onAutoOptimize, isOptimizing, isHeatmap, onToggleHeatmap }: any) {
  return (
    <div className="sticky bottom-8 left-1/2 -translate-x-1/2 z-50 w-full max-w-5xl px-6">
      <Card className="glass p-5 rounded-[2.5rem] border-none shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-6 bg-white/90">
        <div className="flex items-center gap-3">
          <Button 
            onClick={onAutoOptimize}
            disabled={isOptimizing}
            className="rounded-2xl px-10 h-14 bg-primary text-white font-bold hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-primary/25 text-base border-none"
          >
            {isOptimizing ? <RefreshCcw className="w-5 h-5 animate-spin mr-3" /> : <Play className="w-5 h-5 mr-3" />}
            {isOptimizing ? "Calibrating..." : "Auto-Optimize Network"}
          </Button>
          <Button 
            variant="outline" 
            onClick={onToggleHeatmap}
            className={`rounded-2xl h-14 px-8 font-bold transition-all border-slate-200 text-sm ${isHeatmap ? 'bg-indigo-50 text-primary border-primary/30 shadow-inner' : 'bg-white shadow-sm'}`}
          >
            <Activity className="w-4 h-4 mr-3" />
            {isHeatmap ? "Hide Saturation" : "Heatmap Overlay"}
          </Button>
        </div>
        
        <div className="flex items-center gap-8 px-6">
          <div className="flex flex-col items-center">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Status</span>
            <span className="text-xs font-bold text-slate-800">Operational</span>
          </div>
          <div className="w-px h-10 bg-slate-200" />
          <div className="flex gap-3">
             <Button size="icon" variant="ghost" className="rounded-full w-10 h-10 hover:bg-slate-100"><Maximize2 className="w-4 h-4 text-slate-500" /></Button>
             <Button size="icon" variant="ghost" className="rounded-full w-10 h-10 hover:bg-slate-100"><Info className="w-4 h-4 text-slate-500" /></Button>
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
          className="mb-8 inline-flex items-center gap-3 px-5 py-2.5 bg-slate-100 rounded-full text-slate-500 text-[10px] font-bold uppercase tracking-[0.3em]"
        >
          <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          System Status: Operational
        </motion.div>
        
        <motion.h1 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-7xl sm:text-[10rem] font-headline font-bold text-slate-900 tracking-tighter mb-6"
        >
          Flow<span className="text-primary">Sense</span>
        </motion.h1>
        
        <motion.h2 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-xl sm:text-3xl font-light text-slate-500 mb-16 max-w-2xl mx-auto leading-relaxed"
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
            className="rounded-full px-16 py-12 text-2xl font-headline bg-primary text-primary-foreground hover:scale-105 transition-all shadow-[0_35px_60px_-15px_rgba(59,130,246,0.3)] border-none group"
          >
            Launch Hub <ArrowRight className="ml-3 w-7 h-7 group-hover:translate-x-1 transition-transform" />
          </Button>
        </motion.div>
      </div>

      <motion.div 
        className="absolute bottom-16 flex gap-16 text-[11px] font-bold text-slate-300 uppercase tracking-[0.4em]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
      >
        <span>Max-Flow Engine</span>
        <span>Min-Cut Theory</span>
        <span>Dynamic Topologies</span>
      </motion.div>
    </motion.div>
  );
}
