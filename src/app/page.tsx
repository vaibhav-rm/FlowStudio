"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowRight, Activity, Zap, BarChart3, 
  Layers, Map as MapIcon, 
  Play, RefreshCcw, Settings2, Info, Maximize2,
  Lightbulb, Package
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { NetworkGraph } from '@/components/simulation/NetworkGraph';
import { HealthFlower } from '@/components/simulation/HealthFlower';
import { RecommendationsPanel } from '@/components/simulation/RecommendationsPanel';
import { AppSidebar } from '@/components/simulation/AppSidebar';
import { useFlowSimulation } from '@/hooks/use-flow-simulation';
import { Progress } from '@/components/ui/progress';

export default function FlowSenseApp() {
  const [view, setView] = useState<'landing' | 'simulation'>('landing');
  const [isMounted, setIsMounted] = useState(false);
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const { 
    nodes, edges, minCutEdges, maxFlow, efficiencyGap, theoreticalPotential,
    isHeatmap, setIsHeatmap, updateEdgeCapacity, moveNode, addNode, addEdge,
    setPreviewRecId, previewRecId, autoOptimize, isOptimizing, optimizationProgress,
    optimizationStats, resetNetwork
  } = useFlowSimulation();

  if (!isMounted) return null;

  return (
    <main className="min-h-screen bg-[#f8fafc] selection:bg-primary/20 flex w-full">
      <AnimatePresence mode="wait">
        {view === 'landing' ? (
          <LandingPage key="landing" onStart={() => setView('simulation')} />
        ) : (
          <div key="simulation" className="flex flex-1 flex-col min-h-screen">
            <SimulationHeader onReset={resetNetwork} />
            
            <div className="flex-1 flex flex-col p-6 lg:p-10 gap-8 max-w-[1800px] mx-auto w-full relative">
              {/* Main Graph Area */}
              <div className="relative w-full">
                <NetworkGraph 
                  nodes={nodes} 
                  edges={edges} 
                  minCutEdges={minCutEdges}
                  isHeatmap={isHeatmap}
                  onMoveNode={moveNode}
                  onSelectNode={(node) => {
                    setSelectedNodeId(node.id);
                    setIsNavOpen(true);
                  }}
                  previewRecId={previewRecId}
                />
                
                {/* Embedded Status Indicators */}
                <div className="absolute top-6 left-6 flex flex-col gap-2 pointer-events-none z-20">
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
                  <div className="absolute inset-0 z-40 bg-white/10 backdrop-blur-[2px] rounded-[2.5rem] flex items-end p-12 pointer-events-none">
                    <motion.div 
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      className="w-full max-w-xl mx-auto glass p-8 rounded-[2rem] shadow-2xl pointer-events-auto"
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

                {/* Sidebar Insight Triggers (Floating Stack) */}
                <div className="absolute top-6 right-6 z-20 flex flex-col gap-4">
                  {/* Actionable Intelligence Trigger */}
                  <Sheet>
                    <SheetTrigger asChild>
                      <Button size="icon" className="w-14 h-14 rounded-2xl bg-white shadow-2xl hover:scale-105 transition-all text-primary border-none">
                        <Lightbulb className="w-6 h-6" />
                      </Button>
                    </SheetTrigger>
                    <SheetContent side="right" className="w-[400px] sm:w-[540px] p-0 border-none bg-transparent">
                      <div className="h-full pt-16">
                        <RecommendationsPanel 
                          minCutEdges={minCutEdges}
                          onApply={updateEdgeCapacity}
                          onPreview={setPreviewRecId}
                          loading={isOptimizing}
                          optimizationStats={optimizationStats}
                        />
                      </div>
                    </SheetContent>
                  </Sheet>

                  {/* Network Navigation Trigger */}
                  <Sheet open={isNavOpen} onOpenChange={setIsNavOpen}>
                    <SheetTrigger asChild>
                      <Button size="icon" className="w-14 h-14 rounded-2xl bg-white shadow-2xl hover:scale-105 transition-all text-slate-600 border-none">
                        <Package className="w-6 h-6" />
                      </Button>
                    </SheetTrigger>
                    <SheetContent side="right" className="w-[400px] sm:w-[540px] p-0 border-none bg-transparent">
                      <div className="h-full pt-16">
                        <AppSidebar 
                          nodes={nodes} 
                          edges={edges} 
                          onAddNode={addNode} 
                          onAddEdge={addEdge}
                          selectedNodeId={selectedNodeId}
                          onSelectNode={setSelectedNodeId}
                        />
                      </div>
                    </SheetContent>
                  </Sheet>
                </div>
              </div>

              {/* Bottom Control Dock */}
              <ControlDock 
                onAutoOptimize={autoOptimize}
                isOptimizing={isOptimizing}
                isHeatmap={isHeatmap}
                onToggleHeatmap={() => setIsHeatmap(!isHeatmap)}
              />

              {/* System Hub (Metrics) */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Vitals Column */}
                <Card className="glass p-8 rounded-[2.5rem] border-none shadow-lg bg-white/80">
                  <h3 className="text-sm font-bold mb-8 flex items-center gap-2 uppercase tracking-widest text-slate-400">
                    <Activity className="w-4 h-4 text-primary" /> Network Vitals
                  </h3>
                  <div className="flex flex-col items-center">
                    <HealthFlower 
                      efficiency={theoreticalPotential > 0 ? 1 - (efficiencyGap / theoreticalPotential) : 1} 
                      throughput={theoreticalPotential > 0 ? maxFlow / theoreticalPotential : 0} 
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

                {/* Technical Logs / Inventory Nodes */}
                <Card className="lg:col-span-2 glass p-8 rounded-[2.5rem] border-none shadow-lg bg-white/80 overflow-hidden">
                  <h3 className="text-sm font-bold mb-8 flex items-center gap-2 uppercase tracking-widest text-slate-400">
                    <BarChart3 className="w-4 h-4 text-primary" /> Optimization Engine Logs
                  </h3>
                  <div className="space-y-4">
                    <div className="p-5 bg-indigo-50/50 rounded-2xl border border-indigo-100/50">
                      <p className="text-[10px] font-bold text-indigo-400 uppercase mb-2">Algorithm</p>
                      <p className="text-xs font-medium text-indigo-900 leading-relaxed">
                        Edmonds-Karp implementation of the Ford-Fulkerson method. Guaranteed polynomial time complexity O(VE²). Analyzing source capacity nodes {nodes.length} against demand.
                      </p>
                    </div>
                    <div className="p-5 bg-emerald-50/50 rounded-2xl border border-emerald-100/50">
                      <p className="text-[10px] font-bold text-emerald-400 uppercase mb-2">Network Health</p>
                      <p className="text-xs font-medium text-emerald-900 leading-relaxed">
                        Min-cut theorem analysis confirms {minCutEdges.length} critical congestion points. Throughput is at {theoreticalPotential > 0 ? Math.round((maxFlow/theoreticalPotential)*100) : 0}% of theoretical capacity.
                      </p>
                    </div>
                    <div className="p-5 bg-slate-50/50 rounded-2xl border border-slate-100/50">
                      <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">Inventory Nodes</p>
                      <div className="flex gap-2 flex-wrap">
                        {nodes.map(n => (
                          <Badge key={n.id} variant="secondary" className="text-[9px] bg-white border-slate-100">{n.name}</Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </Card>
              </div>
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
          <h1 className="text-3xl font-calligraphic font-bold text-slate-900 leading-none mb-1 tracking-tight">FlowSense <span className="text-primary">Studio</span></h1>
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
        <div className="flex items-center gap-8 px-6 order-2 sm:order-1">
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

        <div className="flex items-center gap-3 order-1 sm:order-2 ml-auto">
          <Button 
            variant="outline" 
            onClick={onToggleHeatmap}
            className={`rounded-2xl h-14 px-8 font-bold transition-all border-slate-200 text-sm ${isHeatmap ? 'bg-indigo-50 text-primary border-primary/30 shadow-inner' : 'bg-white shadow-sm'}`}
          >
            <Activity className="w-4 h-4 mr-3" />
            {isHeatmap ? "Hide Heatmap" : "Heatmap"}
          </Button>
          <Button 
            onClick={onAutoOptimize}
            disabled={isOptimizing}
            className="rounded-2xl px-10 h-14 bg-primary text-white font-bold hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-primary/25 text-base border-none min-w-[200px]"
          >
            {isOptimizing ? <RefreshCcw className="w-5 h-5 animate-spin mr-3" /> : <Play className="w-5 h-5 mr-3" />}
            {isOptimizing ? "Optimizing..." : "Auto-Optimize"}
          </Button>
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
      className="relative w-full h-screen flex flex-col items-center justify-center overflow-hidden bg-black"
    >
      {/* Spline Background */}
      <div className="absolute inset-0 pointer-events-none">
        <iframe 
          src="https://my.spline.design/flowingribbon-TRPznxlh1vtqmDV2W4g4ecpW/" 
          frameBorder="0" 
          width="100%" 
          height="100%"
          className="scale-110"
        />
      </div>

      {/* Grey Layer Overlay */}
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[2px]" />

      <div className="z-10 text-center px-6 max-w-4xl p-16 rounded-[4rem]">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="mb-8 inline-flex items-center gap-3 px-5 py-2.5 bg-white/10 rounded-full text-white/60 text-[10px] font-bold uppercase tracking-[0.3em] font-serif-classic"
        >
          <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          System Status: Operational
        </motion.div>
        
        <motion.h1 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-7xl sm:text-[10rem] font-calligraphic font-bold text-white tracking-normal mb-6 drop-shadow-2xl"
        >
          FlowSense
        </motion.h1>
        
        <motion.h2 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-xl sm:text-3xl font-serif-classic font-light text-white/70 mb-16 max-w-2xl mx-auto leading-relaxed"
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
            Launch Simulation <ArrowRight className="ml-3 w-7 h-7 group-hover:translate-x-1 transition-transform" />
          </Button>
        </motion.div>
      </div>

      <motion.div 
        className="absolute bottom-16 flex gap-16 text-[11px] font-bold text-white/30 uppercase tracking-[0.4em] font-serif-classic"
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
