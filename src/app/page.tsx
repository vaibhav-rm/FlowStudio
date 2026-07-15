
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowRight, Activity, Zap, BarChart3, 
  Layers, Map as MapIcon, 
  Play, RefreshCcw, Settings2, Info, Maximize2,
  Lightbulb, Package, CheckCircle2, TrendingUp,
  AlertTriangle, ShieldCheck, Compass,
  SkipBack, SkipForward, ChevronLeft, ChevronRight, Pause
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { NetworkGraph } from '@/components/simulation/NetworkGraph';
import { HealthFlower } from '@/components/simulation/HealthFlower';
import { RecommendationsPanel } from '@/components/simulation/RecommendationsPanel';
import { AppSidebar } from '@/components/simulation/AppSidebar';
import { useFlowSimulation, OptimizationReport } from '@/hooks/use-flow-simulation';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { dijkstra, getEdmondsKarpSteps, FlowStep, getKruskalMST } from '@/lib/algorithms';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function FlowSenseApp() {
  const [view, setView] = useState<'landing' | 'simulation'>('landing');
  const [isMounted, setIsMounted] = useState(false);
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const { 
    nodes, edges, rawEdges, minCutEdges, maxFlow, efficiencyGap, theoreticalPotential,
    isHeatmap, setIsHeatmap, updateEdgeCapacity, moveNode, addNode, addEdge,
    setPreviewRecId, previewRecId, autoOptimize, isOptimizing, optimizationProgress,
    optimizationStage, optimizationReport, setOptimizationReport, resetNetwork
  } = useFlowSimulation();

  const [dijkstraStart, setDijkstraStart] = useState<string | null>(null);
  const [dijkstraEnd, setDijkstraEnd] = useState<string | null>(null);
  const [isDijkstraMode, setIsDijkstraMode] = useState(false);

  const dijkstraPathResult = useMemo(() => {
    if (!dijkstraStart || !dijkstraEnd) return null;
    return dijkstra(nodes, rawEdges, dijkstraStart, dijkstraEnd);
  }, [nodes, rawEdges, dijkstraStart, dijkstraEnd]);

  const [isMSTMode, setIsMSTMode] = useState(false);

  const computedMstEdges = useMemo(() => {
    if (!isMSTMode) return null;
    return getKruskalMST(nodes, rawEdges);
  }, [isMSTMode, nodes, rawEdges]);

  const [isPlayerMode, setIsPlayerMode] = useState(false);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [isPlayerPlaying, setIsPlayerPlaying] = useState(false);

  const computedPlayerSteps = useMemo(() => {
    if (!isPlayerMode) return [];
    const suppliers = nodes.filter(n => n.type === 'Supplier').map(n => n.id);
    const sinks = nodes.filter(n => n.type === 'Retail Store').map(n => n.id);
    return getEdmondsKarpSteps(nodes, rawEdges, suppliers, sinks);
  }, [isPlayerMode, nodes, rawEdges]);

  // Adjust step index if steps array shrinks/changes
  useEffect(() => {
    if (isPlayerMode && computedPlayerSteps.length > 0) {
      if (currentStepIdx >= computedPlayerSteps.length) {
        setCurrentStepIdx(computedPlayerSteps.length - 1);
      }
    }
  }, [computedPlayerSteps, isPlayerMode, currentStepIdx]);

  // Autoplay functionality
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isPlayerMode && isPlayerPlaying && computedPlayerSteps.length > 0) {
      interval = setInterval(() => {
        setCurrentStepIdx(prev => {
          if (prev >= computedPlayerSteps.length - 1) {
            setIsPlayerPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 1800); // 1.8 seconds per step for easier reading of logs
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlayerMode, isPlayerPlaying, computedPlayerSteps]);

  // Computed step details for rendering
  const currentStep = computedPlayerSteps[currentStepIdx];
  const displayEdges = isPlayerMode && currentStep ? currentStep.edges : edges;
  const displayMinCut = isPlayerMode && currentStep ? currentStep.minCutEdges : minCutEdges;
  const displayMaxFlow = isPlayerMode && currentStep ? currentStep.maxFlow : maxFlow;
  const displayEkPath = isPlayerMode && currentStep ? currentStep.path : null;
  const displayEfficiencyGap = Math.max(0, theoreticalPotential - displayMaxFlow);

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
                  edges={displayEdges} 
                  minCutEdges={displayMinCut}
                  isHeatmap={isHeatmap}
                  onMoveNode={moveNode}
                  onSelectNode={(node) => {
                    if (isPlayerMode || isMSTMode) return; // Disable side panel interactions during player/MST execution
                    if (isDijkstraMode) {
                      if (node.type === 'Supplier') {
                        setDijkstraStart(node.id);
                      } else if (node.type === 'Retail Store') {
                        setDijkstraEnd(node.id);
                      } else {
                        setSelectedNodeId(node.id);
                        setIsNavOpen(true);
                      }
                    } else {
                      setSelectedNodeId(node.id);
                      setIsNavOpen(true);
                    }
                  }}
                  previewRecId={previewRecId}
                  dijkstraPath={dijkstraPathResult?.path}
                  ekPath={displayEkPath}
                  mstEdges={computedMstEdges}
                />

                {/* Dijkstra Route Explorer Card */}
                <AnimatePresence>
                  {isDijkstraMode && (
                    <motion.div
                      initial={{ opacity: 0, x: -20, scale: 0.95 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, x: -20, scale: 0.95 }}
                      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                      className="absolute top-6 left-6 z-30 glass p-6 rounded-[2rem] border-none shadow-2xl bg-white/95 max-w-sm w-full pointer-events-auto"
                    >
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
                          <Compass className="w-4 h-4 text-purple-500" /> Route Optimizer (Dijkstra)
                        </h3>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-6 w-6 p-0 rounded-full hover:bg-slate-100 font-bold" 
                          onClick={() => {
                            setIsDijkstraMode(false);
                            setDijkstraStart(null);
                            setDijkstraEnd(null);
                          }}
                        >
                          ✕
                        </Button>
                      </div>
                      <p className="text-[11px] text-slate-500 mb-4 leading-relaxed font-medium">
                        Select an Origin (Supplier) and a Destination (Retail) node by clicking them on the map.
                      </p>
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400 block mb-1">Origin</span>
                            <Select value={dijkstraStart || ''} onValueChange={setDijkstraStart}>
                              <SelectTrigger className="h-10 rounded-xl bg-slate-50 border-slate-100 text-xs">
                                <SelectValue placeholder="Select Origin" />
                              </SelectTrigger>
                              <SelectContent className="rounded-xl">
                                {nodes.filter(n => n.type === 'Supplier').map(n => (
                                  <SelectItem key={n.id} value={n.id} className="text-xs">{n.name}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400 block mb-1">Destination</span>
                            <Select value={dijkstraEnd || ''} onValueChange={setDijkstraEnd}>
                              <SelectTrigger className="h-10 rounded-xl bg-slate-50 border-slate-100 text-xs">
                                <SelectValue placeholder="Select Dest" />
                              </SelectTrigger>
                              <SelectContent className="rounded-xl">
                                {nodes.filter(n => n.type === 'Retail Store').map(n => (
                                  <SelectItem key={n.id} value={n.id} className="text-xs">{n.name}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        
                        {dijkstraPathResult && dijkstraPathResult.path.length > 1 ? (
                          <div className="mt-4 p-4 bg-purple-50/50 rounded-2xl border border-purple-100/50 space-y-2">
                            <div className="flex justify-between text-xs font-bold text-purple-900">
                              <span>Total Delivery Time:</span>
                              <span>{dijkstraPathResult.distance} days</span>
                            </div>
                            <div className="text-[10px] font-semibold text-purple-500 uppercase tracking-wider">
                              Optimized Route:
                            </div>
                            <div className="text-[11px] text-purple-950 font-semibold leading-relaxed">
                              {dijkstraPathResult.path.map(id => nodes.find(n => n.id === id)?.name).join(' → ')}
                            </div>
                          </div>
                        ) : (
                          dijkstraStart && dijkstraEnd && (
                            <div className="p-3 bg-rose-50 rounded-2xl border border-rose-100 text-[10px] font-bold text-rose-500 uppercase tracking-wider text-center">
                              No Route Found between Selected Hubs
                            </div>
                          )
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Edmonds-Karp Simulation Player Card */}
                <AnimatePresence>
                  {isPlayerMode && (
                    <motion.div
                      initial={{ opacity: 0, x: -20, scale: 0.95 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, x: -20, scale: 0.95 }}
                      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                      className="absolute top-6 left-6 z-30 glass p-6 rounded-[2rem] border-none shadow-2xl bg-white/95 max-w-md w-full pointer-events-auto"
                    >
                      <div className="flex justify-between items-center mb-3">
                        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
                          <Activity className="w-4 h-4 text-cyan-500 animate-pulse" /> Algorithmic Player
                        </h3>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-6 w-6 p-0 rounded-full hover:bg-slate-100 font-bold text-slate-400 hover:text-slate-600 transition-colors" 
                          onClick={() => {
                            setIsPlayerMode(false);
                            setIsPlayerPlaying(false);
                            setCurrentStepIdx(0);
                          }}
                        >
                          ✕
                        </Button>
                      </div>
                      
                      <div className="mb-4">
                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">
                          Algorithm: Edmonds-Karp (BFS)
                        </div>
                        <div className="text-xs font-semibold text-slate-700">
                          Step {currentStepIdx} of {computedPlayerSteps.length - 1}
                        </div>
                      </div>

                      {/* Timeline Indicators */}
                      <div className="flex items-center gap-1.5 mb-4 overflow-x-auto py-1 scrollbar-thin">
                        {computedPlayerSteps.map((step, idx) => {
                          const isActive = idx === currentStepIdx;
                          const isFinished = step.type === 'finished';
                          const isInit = step.type === 'init';
                          let dotColor = 'bg-slate-200';
                          if (isActive) {
                            dotColor = 'bg-cyan-500 ring-4 ring-cyan-100';
                          } else if (idx < currentStepIdx) {
                            dotColor = 'bg-cyan-300';
                          } else if (isFinished) {
                            dotColor = 'bg-emerald-400';
                          } else if (isInit) {
                            dotColor = 'bg-slate-300';
                          }
                          return (
                            <button
                              key={`step-dot-${idx}`}
                              onClick={() => {
                                setCurrentStepIdx(idx);
                                setIsPlayerPlaying(false);
                              }}
                              className={`w-3.5 h-3.5 rounded-full ${dotColor} transition-all shrink-0 hover:scale-125`}
                              title={`Go to step ${idx}: ${step.type}`}
                            />
                          );
                        })}
                      </div>

                      {/* Log Description Box */}
                      <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100/80 mb-5 min-h-[110px] max-h-[150px] overflow-y-auto">
                        <p className="text-[11px] font-semibold text-slate-600 leading-relaxed">
                          {currentStep ? currentStep.description : 'Initializing algorithm...'}
                        </p>
                      </div>

                      {/* Control Buttons */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex gap-1.5">
                          <Button
                            variant="outline"
                            size="icon"
                            className="w-10 h-10 rounded-xl border-slate-200 bg-white"
                            disabled={currentStepIdx === 0}
                            onClick={() => {
                              setCurrentStepIdx(0);
                              setIsPlayerPlaying(false);
                            }}
                            title="Jump to Start"
                          >
                            <SkipBack className="w-4 h-4 text-slate-600" />
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            className="w-10 h-10 rounded-xl border-slate-200 bg-white"
                            disabled={currentStepIdx === 0}
                            onClick={() => {
                              setCurrentStepIdx(prev => prev - 1);
                              setIsPlayerPlaying(false);
                            }}
                            title="Step Backward"
                          >
                            <ChevronLeft className="w-4 h-4 text-slate-600" />
                          </Button>
                        </div>

                        <Button
                          className={`rounded-xl h-11 px-6 font-bold flex items-center gap-2 border-none shadow-md ${isPlayerPlaying ? 'bg-amber-500 hover:bg-amber-600 text-white' : 'bg-cyan-500 hover:bg-cyan-600 text-white'}`}
                          onClick={() => {
                            if (currentStepIdx >= computedPlayerSteps.length - 1) {
                              setCurrentStepIdx(0);
                              setIsPlayerPlaying(true);
                            } else {
                              setIsPlayerPlaying(!isPlayerPlaying);
                            }
                          }}
                        >
                          {isPlayerPlaying ? (
                            <>
                              <Pause className="w-4 h-4 animate-pulse" /> Pause
                            </>
                          ) : (
                            <>
                              <Play className="w-4 h-4 fill-current animate-pulse" /> Play Steps
                            </>
                          )}
                        </Button>

                        <div className="flex gap-1.5">
                          <Button
                            variant="outline"
                            size="icon"
                            className="w-10 h-10 rounded-xl border-slate-200 bg-white"
                            disabled={currentStepIdx >= computedPlayerSteps.length - 1}
                            onClick={() => {
                              setCurrentStepIdx(prev => prev + 1);
                              setIsPlayerPlaying(false);
                            }}
                            title="Step Forward"
                          >
                            <ChevronRight className="w-4 h-4 text-slate-600" />
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            className="w-10 h-10 rounded-xl border-slate-200 bg-white"
                            disabled={currentStepIdx >= computedPlayerSteps.length - 1}
                            onClick={() => {
                              setCurrentStepIdx(computedPlayerSteps.length - 1);
                              setIsPlayerPlaying(false);
                            }}
                            title="Jump to End"
                          >
                            <SkipForward className="w-4 h-4 text-slate-600" />
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Global Overlays */}
                <AnimatePresence>
                  {isOptimizing && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 z-50 bg-slate-900/40 backdrop-blur-md rounded-[3rem] flex items-center justify-center p-12"
                    >
                      <motion.div 
                        initial={{ scale: 0.9, y: 20 }}
                        animate={{ scale: 1, y: 0 }}
                        className="w-full max-w-xl glass p-10 rounded-[3rem] shadow-2xl border-white/20"
                      >
                        <div className="flex flex-col items-center text-center">
                          <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mb-6">
                            <RefreshCcw className="w-10 h-10 text-primary animate-spin" />
                          </div>
                          <h2 className="text-2xl font-bold text-white mb-2 font-headline uppercase tracking-widest">{optimizationStage}</h2>
                          <p className="text-white/60 text-sm mb-8 font-medium">FlowSense Neural Optimization Engine Active</p>
                          
                          <div className="w-full space-y-2">
                            <div className="flex justify-between text-[10px] font-bold text-white/40 uppercase tracking-widest">
                              <span>Computing Delta</span>
                              <span>{optimizationProgress}%</span>
                            </div>
                            <Progress value={optimizationProgress} className="h-2 rounded-full bg-white/10" />
                          </div>
                        </div>
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Floating Insight Triggers */}
                <div className="absolute top-6 right-6 z-20 flex flex-col gap-4">
                  <Sheet>
                    <SheetTrigger asChild>
                      <Button size="icon" className="w-14 h-14 rounded-2xl bg-white shadow-2xl hover:scale-105 transition-all text-primary border-none">
                        <Lightbulb className="w-6 h-6" />
                      </Button>
                    </SheetTrigger>
                    <SheetContent side="right" className="w-[400px] sm:w-[540px] p-0 border-none bg-transparent">
                      <SheetTitle className="sr-only">Action Intelligence</SheetTitle>
                      <SheetDescription className="sr-only">Logistics optimization and recommendation panels.</SheetDescription>
                      <div className="h-full pt-16">
                        <RecommendationsPanel 
                          nodes={nodes}
                          minCutEdges={minCutEdges}
                          maxFlow={maxFlow}
                          theoreticalPotential={theoreticalPotential}
                          onApply={updateEdgeCapacity}
                          onPreview={setPreviewRecId}
                          loading={isOptimizing}
                        />
                      </div>
                    </SheetContent>
                  </Sheet>

                  <Sheet open={isNavOpen} onOpenChange={setIsNavOpen}>
                    <SheetTrigger asChild>
                      <Button size="icon" className="w-14 h-14 rounded-2xl bg-white shadow-2xl hover:scale-105 transition-all text-slate-600 border-none">
                        <Package className="w-6 h-6" />
                      </Button>
                    </SheetTrigger>
                    <SheetContent side="right" className="w-[400px] sm:w-[540px] p-0 border-none bg-transparent">
                      <SheetTitle className="sr-only">Network Explorer</SheetTitle>
                      <SheetDescription className="sr-only">Add and manage operational network nodes and routes.</SheetDescription>
                      <div className="h-full pt-16">
                        <AppSidebar 
                          nodes={nodes} 
                          edges={rawEdges} 
                          onAddNode={addNode} 
                          onAddEdge={addEdge}
                          selectedNodeId={selectedNodeId}
                          onSelectNode={setSelectedNodeId}
                        />
                      </div>
                    </SheetContent>
                  </Sheet>

                  {/* Complexity Analysis Trigger */}
                  <Sheet>
                    <SheetTrigger asChild>
                      <Button size="icon" className="w-14 h-14 rounded-2xl bg-white shadow-2xl hover:scale-105 transition-all text-amber-500 border-none" title="Algorithm Complexity Analysis">
                        <BarChart3 className="w-6 h-6" />
                      </Button>
                    </SheetTrigger>
                    <SheetContent side="right" className="w-[450px] sm:w-[600px] p-0 border-none bg-transparent">
                      <SheetTitle className="sr-only">Algorithm Complexity Analysis</SheetTitle>
                      <SheetDescription className="sr-only">Interactive big-O scaling simulator and DAA concepts review.</SheetDescription>
                      <div className="h-full pt-16">
                        <ComplexityAnalysisSheet />
                      </div>
                    </SheetContent>
                  </Sheet>
                </div>
              </div>

              {/* Bottom Control Dock - Shifted Left */}
              <ControlDock 
                onAutoOptimize={autoOptimize}
                isOptimizing={isOptimizing}
                isHeatmap={isHeatmap}
                onToggleHeatmap={() => setIsHeatmap(!isHeatmap)}
                isDijkstraMode={isDijkstraMode}
                onToggleDijkstra={() => {
                  setIsDijkstraMode(!isDijkstraMode);
                  setIsPlayerMode(false);
                  setIsPlayerPlaying(false);
                  setIsMSTMode(false);
                  if (!isDijkstraMode) {
                    setDijkstraStart(null);
                    setDijkstraEnd(null);
                  }
                }}
                isPlayerMode={isPlayerMode}
                onTogglePlayerMode={() => {
                  setIsPlayerMode(!isPlayerMode);
                  setIsDijkstraMode(false);
                  setIsMSTMode(false);
                  setIsPlayerPlaying(false);
                  setCurrentStepIdx(0);
                  setDijkstraStart(null);
                  setDijkstraEnd(null);
                }}
                isMSTMode={isMSTMode}
                onToggleMST={() => {
                  setIsMSTMode(!isMSTMode);
                  setIsDijkstraMode(false);
                  setIsPlayerMode(false);
                  setIsPlayerPlaying(false);
                  setIsHeatmap(false);
                  setDijkstraStart(null);
                  setDijkstraEnd(null);
                }}
              />

              {/* Post-Optimization Report */}
              <AnimatePresence>
                {optimizationReport && (
                  <OptimizationReportModal 
                    report={optimizationReport} 
                    onClose={() => setOptimizationReport(null)} 
                  />
                )}
              </AnimatePresence>

              {/* System Hub (Metrics) */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
                <Card className="glass p-8 rounded-[2.5rem] border-none shadow-lg bg-white/80">
                  <h3 className="text-sm font-bold mb-8 flex items-center gap-2 uppercase tracking-widest text-slate-400">
                    <Activity className="w-4 h-4 text-primary" /> Network Vitals
                  </h3>
                  <div className="flex flex-col items-center">
                    <HealthFlower 
                      efficiency={theoreticalPotential > 0 ? displayMaxFlow / theoreticalPotential : 0} 
                      throughput={theoreticalPotential > 0 ? displayMaxFlow / theoreticalPotential : 0} 
                      delays={displayMinCut.length > 2 ? 0.3 : 0.05} 
                      utilization={0.6} 
                    />
                    
                    <div className="grid grid-cols-2 gap-4 w-full mt-10">
                      <MetricItem label="Throughput" value={displayMaxFlow} suffix=" units/hr" />
                      <MetricItem 
                        label="Efficiency Gap" 
                        value={displayEfficiencyGap} 
                        color={displayEfficiencyGap > 20 ? "text-rose-500" : "text-emerald-500"} 
                        suffix=" units"
                      />
                      <MetricItem label="Potential" value={theoreticalPotential} suffix=" units" />
                      <MetricItem label="Bottlenecks" value={displayMinCut.length} color={displayMinCut.length > 0 ? "text-amber-500" : "text-emerald-500"} />
                    </div>
                  </div>
                </Card>

                <Card className="lg:col-span-2 glass p-8 rounded-[2.5rem] border-none shadow-lg bg-white/80 overflow-hidden">
                  <h3 className="text-sm font-bold mb-8 flex items-center gap-2 uppercase tracking-widest text-slate-400">
                    <BarChart3 className="w-4 h-4 text-primary" /> Optimization Engine Logs
                  </h3>
                  <div className="space-y-4">
                    <div className="p-5 bg-indigo-50/50 rounded-2xl border border-indigo-100/50">
                      <p className="text-[10px] font-bold text-indigo-400 uppercase mb-2">Algorithm</p>
                      <p className="text-xs font-medium text-indigo-900 leading-relaxed">
                        Continuous min-cut theorem analysis active. AI agent is monitoring {edges.length} transportation routes for structural friction points and single points of failure.
                      </p>
                    </div>
                    <div className="p-5 bg-emerald-50/50 rounded-2xl border border-emerald-100/50">
                      <p className="text-[10px] font-bold text-emerald-400 uppercase mb-2">Logistics Health</p>
                      <p className="text-xs font-medium text-emerald-900 leading-relaxed">
                        Currently operating at {theoreticalPotential > 0 ? Math.round((maxFlow/theoreticalPotential)*100) : 0}% efficiency. Optimization engine recommends capacity relief at critical source hubs.
                      </p>
                    </div>
                    <div className="p-5 bg-slate-50/50 rounded-2xl border border-slate-100/50">
                      <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">Active Topology</p>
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

function OptimizationReportModal({ report, onClose }: { report: OptimizationReport, onClose: () => void }) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-xl flex items-center justify-center p-6"
    >
      <motion.div 
        initial={{ scale: 0.95, y: 30 }}
        animate={{ scale: 1, y: 0 }}
        className="w-full max-w-4xl bg-white rounded-[3rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="bg-primary p-10 text-white flex justify-between items-center">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <ShieldCheck className="w-8 h-8" />
              <h2 className="text-3xl font-headline font-bold">Optimization Success</h2>
            </div>
            <p className="text-white/80 font-medium">Logistics efficiency has been maximized.</p>
          </div>
          <Button onClick={onClose} variant="secondary" className="rounded-2xl px-8 h-12 font-bold bg-white text-primary hover:bg-white/90">Dismiss Report</Button>
        </div>

        <ScrollArea className="flex-1 p-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-6">Performance Improvements</h3>
              <div className="space-y-6">
                <ReportMetric 
                  label="Network Throughput" 
                  before={report.before.throughput} 
                  after={report.after.throughput} 
                  unit="units/hr"
                />
                <ReportMetric 
                  label="System Efficiency" 
                  before={report.before.efficiency} 
                  after={report.after.efficiency} 
                  unit="%"
                />
                <ReportMetric 
                  label="Critical Bottlenecks" 
                  before={report.before.bottlenecks} 
                  after={report.after.bottlenecks} 
                  inverse
                />
                <ReportMetric 
                  label="Average Delivery Delay" 
                  before={report.before.delay} 
                  after={report.after.delay} 
                  unit="min"
                  inverse
                />
              </div>
            </div>

            <div className="space-y-10">
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-6">AI Engineering Rationale</h3>
                <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
                  <p className="text-sm text-slate-600 leading-relaxed font-medium italic">
                    "{report.reasoning}"
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-6">Modifications Performed</h3>
                <div className="space-y-3">
                  {report.changes.map((change, i) => (
                    <div key={i} className="flex items-start gap-3 p-4 bg-white border border-slate-100 rounded-2xl">
                      <span className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-500 flex items-center justify-center text-[10px] font-bold shrink-0">{i+1}</span>
                      <p className="text-[11px] font-bold text-slate-700">{change}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </ScrollArea>
      </motion.div>
    </motion.div>
  );
}

function ReportMetric({ label, before, after, unit = "", inverse = false }: any) {
  const isImprovement = inverse ? after < before : after > before;
  return (
    <div className="p-6 bg-slate-50/50 rounded-[2rem] border border-slate-100">
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">{label}</p>
      <div className="flex items-end justify-between">
        <div className="flex items-center gap-4">
          <span className="text-xl font-bold text-slate-400">{before}{unit}</span>
          <ArrowRight className="w-4 h-4 text-slate-300" />
          <span className="text-3xl font-headline font-bold text-slate-900">{after}{unit}</span>
        </div>
        <Badge className={`px-4 py-1.5 rounded-full ${isImprovement ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-600'} border-none text-[10px] font-bold`}>
          {isImprovement ? <TrendingUp className="w-3 h-3 mr-1" /> : null}
          {Math.round(Math.abs((after - before) / (before || 1)) * 100)}% Change
        </Badge>
      </div>
    </div>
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

function ControlDock({ 
  onAutoOptimize, 
  isOptimizing, 
  isHeatmap, 
  onToggleHeatmap, 
  isDijkstraMode, 
  onToggleDijkstra,
  isPlayerMode,
  onTogglePlayerMode,
  isMSTMode,
  onToggleMST
}: any) {
  return (
    <div className="fixed bottom-10 left-10 z-[60] pointer-events-none flex justify-start w-full px-6">
      <Card className="glass p-4 rounded-[2.5rem] border-none shadow-2xl flex items-center gap-4 bg-white/90 pointer-events-auto border-primary/10">
        <div className="flex items-center gap-2 px-6 border-r border-slate-200">
           <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
           <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Neural Engine: Active</span>
        </div>

        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            onClick={onToggleHeatmap}
            disabled={isDijkstraMode || isPlayerMode || isMSTMode}
            className={`rounded-2xl h-14 px-8 font-bold transition-all border-slate-200 text-sm ${isHeatmap ? 'bg-indigo-50 text-primary border-primary/30 shadow-inner' : 'bg-white shadow-sm'}`}
          >
            <Activity className="w-4 h-4 mr-3" />
            {isHeatmap ? "Hide Heatmap" : "Heatmap"}
          </Button>

          <Button 
            variant="outline" 
            onClick={onToggleDijkstra}
            disabled={isPlayerMode || isMSTMode}
            className={`rounded-2xl h-14 px-8 font-bold transition-all border-slate-200 text-sm ${isDijkstraMode ? 'bg-purple-50 text-purple-600 border-purple-300 shadow-inner' : 'bg-white shadow-sm'}`}
          >
            <Compass className="w-4 h-4 mr-3" />
            {isDijkstraMode ? "Exit Route Optimizer" : "Route Optimizer"}
          </Button>

          <Button 
            variant="outline" 
            onClick={onTogglePlayerMode}
            disabled={isDijkstraMode || isMSTMode}
            className={`rounded-2xl h-14 px-8 font-bold transition-all border-slate-200 text-sm ${isPlayerMode ? 'bg-cyan-50 text-cyan-600 border-cyan-300 shadow-inner' : 'bg-white shadow-sm'}`}
          >
            <Play className="w-4 h-4 mr-3 fill-current" />
            {isPlayerMode ? "Exit Algorithmic Player" : "Edmonds-Karp Player"}
          </Button>

          <Button 
            variant="outline" 
            onClick={onToggleMST}
            disabled={isDijkstraMode || isPlayerMode}
            className={`rounded-2xl h-14 px-8 font-bold transition-all border-slate-200 text-sm ${isMSTMode ? 'bg-amber-50 text-amber-600 border-amber-300 shadow-inner' : 'bg-white shadow-sm'}`}
          >
            <Layers className="w-4 h-4 mr-3" />
            {isMSTMode ? "Exit MST Backbone" : "MST Backbone"}
          </Button>

          <Button 
            onClick={onAutoOptimize}
            disabled={isOptimizing || isDijkstraMode || isPlayerMode || isMSTMode}
            className="rounded-2xl px-12 h-14 bg-primary text-white font-bold hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-primary/25 text-base border-none min-w-[240px] group"
          >
            {isOptimizing ? <RefreshCcw className="w-5 h-5 animate-spin mr-3" /> : <Zap className="w-5 h-5 mr-3 group-hover:animate-pulse" />}
            {isOptimizing ? "Analyzing Network..." : "Auto-Optimize Network"}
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
      <div className="absolute inset-0 pointer-events-none">
        <iframe 
          src="https://my.spline.design/flowingribbon-TRPznxlh1vtqmDV2W4g4ecpW/" 
          frameBorder="0" 
          width="100%" 
          height="100%"
          className="scale-110"
        />
      </div>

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

/**
 * ComplexityAnalysisSheet sidebar overlay for DAA concepts.
 */
function ComplexityAnalysisSheet() {
  const [activeTab, setActiveTab] = useState<'simulator' | 'theory' | 'pseudocode'>('simulator');
  const [vNodes, setVNodes] = useState<number>(30);
  const [eEdges, setEEdges] = useState<number>(60);

  const dijkstraOps = Math.round((vNodes + eEdges) * Math.log2(vNodes));
  const ekOps = Math.round(vNodes * Math.pow(eEdges, 2));
  const kruskalOps = Math.round(eEdges * Math.log2(eEdges));

  const logDijkstra = Math.log10(dijkstraOps);
  const logEk = Math.log10(ekOps);
  const logKruskal = Math.log10(kruskalOps);
  const maxLog = Math.max(logDijkstra, logEk, logKruskal, 1);

  const dijkstraBarWidth = Math.max(8, (logDijkstra / maxLog) * 100);
  const ekBarWidth = Math.max(8, (logEk / maxLog) * 100);
  const kruskalBarWidth = Math.max(8, (logKruskal / maxLog) * 100);

  const formatOps = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  return (
    <Card className="h-full bg-slate-900/95 border-none shadow-2xl overflow-hidden flex flex-col backdrop-blur-2xl rounded-l-[2.5rem] text-slate-100 p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-3">
          <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/30 text-[10px] font-bold tracking-widest uppercase">
            DAA Academic Module
          </Badge>
        </div>
        <h2 className="text-2xl font-bold font-headline uppercase tracking-wide text-white">
          Algorithm Design & Analysis
        </h2>
        <p className="text-xs text-slate-400 font-medium mt-1">
          Explore asymptotic complexity bounds and scaling behavior.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex bg-slate-850/50 p-1.5 rounded-2xl mb-8 border border-slate-700/30 shrink-0">
        <button
          onClick={() => setActiveTab('simulator')}
          className={`flex-1 py-3 text-xs font-bold rounded-xl transition-all ${
            activeTab === 'simulator' 
              ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/20' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Complexity Simulator
        </button>
        <button
          onClick={() => setActiveTab('theory')}
          className={`flex-1 py-3 text-xs font-bold rounded-xl transition-all ${
            activeTab === 'theory' 
              ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/20' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Paradigm Theory
        </button>
        <button
          onClick={() => setActiveTab('pseudocode')}
          className={`flex-1 py-3 text-xs font-bold rounded-xl transition-all ${
            activeTab === 'pseudocode' 
              ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/20' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Pseudocode Trace
        </button>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto pr-1">
        {activeTab === 'simulator' && (
          <div className="space-y-8">
            <div className="p-6 bg-slate-800/40 rounded-[2rem] border border-slate-700/20 space-y-6">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-2">
                <Settings2 className="w-4 h-4 text-amber-400" /> Graph Parameters
              </h3>
              
              {/* Sliders */}
              <div className="space-y-5">
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-2">
                    <span className="text-slate-400">Vertices (Nodes V)</span>
                    <span className="text-amber-400 font-bold">{vNodes}</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="150"
                    value={vNodes}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setVNodes(v);
                      // Clamp edges to maximum possible simple graph edges
                      const maxEdges = (v * (v - 1)) / 2;
                      if (eEdges > maxEdges) setEEdges(Math.max(5, maxEdges));
                    }}
                    className="w-full accent-amber-500 cursor-pointer bg-slate-700 h-1.5 rounded-lg appearance-none animate-none"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold mb-2">
                    <span className="text-slate-400">Edges (Transit Routes E)</span>
                    <span className="text-amber-400 font-bold">{eEdges}</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max={Math.min(300, (vNodes * (vNodes - 1)) / 2 || 5)}
                    value={eEdges}
                    onChange={(e) => setEEdges(Number(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer bg-slate-700 h-1.5 rounded-lg appearance-none animate-none"
                  />
                </div>
              </div>
            </div>

            {/* Visual Scaling Operations comparison */}
            <div className="p-6 bg-slate-800/40 rounded-[2rem] border border-slate-700/20 space-y-6">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-amber-400" /> Asymptotic Operations
              </h3>

              <div className="space-y-6">
                {/* Dijkstra */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="flex items-center gap-2 text-purple-300">
                      <Compass className="w-4 h-4" /> Dijkstra SSSP
                    </span>
                    <span className="text-slate-400 font-medium">
                      O((V+E) log V) &asymp; <strong className="text-slate-100">{formatOps(dijkstraOps)}</strong> ops
                    </span>
                  </div>
                  <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden">
                    <div 
                      className="bg-purple-500 h-full rounded-full transition-all duration-300 shadow-[0_0_12px_rgba(168,85,247,0.5)]"
                      style={{ width: `${dijkstraBarWidth}%` }}
                    />
                  </div>
                </div>

                {/* Kruskal */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="flex items-center gap-2 text-amber-300">
                      <Layers className="w-4 h-4" /> Kruskal MST
                    </span>
                    <span className="text-slate-400 font-medium">
                      O(E log E) &asymp; <strong className="text-slate-100">{formatOps(kruskalOps)}</strong> ops
                    </span>
                  </div>
                  <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden">
                    <div 
                      className="bg-amber-500 h-full rounded-full transition-all duration-300 shadow-[0_0_12px_rgba(234,179,8,0.5)]"
                      style={{ width: `${kruskalBarWidth}%` }}
                    />
                  </div>
                </div>

                {/* Edmonds-Karp */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="flex items-center gap-2 text-cyan-300">
                      <Play className="w-4 h-4 animate-none" /> Edmonds-Karp Max-Flow
                    </span>
                    <span className="text-slate-400 font-medium">
                      O(V E&sup2;) &asymp; <strong className="text-slate-100">{formatOps(ekOps)}</strong> ops
                    </span>
                  </div>
                  <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden">
                    <div 
                      className="bg-cyan-500 h-full rounded-full transition-all duration-300 shadow-[0_0_12px_rgba(6,182,212,0.5)]"
                      style={{ width: `${ekBarWidth}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="p-4 bg-slate-900/50 rounded-2xl border border-slate-800 flex items-start gap-3">
                <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <p className="text-[10px] text-slate-400 leading-relaxed font-semibold">
                  Notice how Edmonds-Karp ($O(VE^2)$) scales quadratically with density, causing operations to grow exponentially compared to Dijkstra or Kruskal. Visual operations use a base-10 logarithmic scaling to allow comparison on a single chart.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'theory' && (
          <div className="space-y-6 text-slate-300">
            {/* Dijkstra Theory */}
            <div className="p-5 bg-slate-800/40 rounded-2xl border border-slate-700/20 space-y-3">
              <h4 className="text-sm font-bold text-purple-300 flex items-center gap-2">
                <Compass className="w-4 h-4" /> Dijkstra's Algorithm
              </h4>
              <p className="text-xs leading-relaxed text-slate-400 font-medium">
                <strong>Paradigm:</strong> Greedy. <br/>
                Maintains a set of solved vertices and repeatedly selects the vertex with the minimum tentative distance using a priority queue. It optimizes single-source shortest path problems.
              </p>
            </div>

            {/* Kruskal's Theory */}
            <div className="p-5 bg-slate-800/40 rounded-2xl border border-slate-700/20 space-y-3">
              <h4 className="text-sm font-bold text-amber-300 flex items-center gap-2">
                <Layers className="w-4 h-4" /> Kruskal's MST Algorithm
              </h4>
              <p className="text-xs leading-relaxed text-slate-400 font-medium">
                <strong>Paradigm:</strong> Greedy. <br/>
                Finds a subset of edges that forms a tree connecting all vertices with the minimum total weight. It sorts all edges and uses a Disjoint Set Union (DSU) structure to avoid cycle formations.
              </p>
            </div>

            {/* Edmonds-Karp Theory */}
            <div className="p-5 bg-slate-800/40 rounded-2xl border border-slate-700/20 space-y-3">
              <h4 className="text-sm font-bold text-cyan-300 flex items-center gap-2">
                <Play className="w-4 h-4" /> Edmonds-Karp Max-Flow
              </h4>
              <p className="text-xs leading-relaxed text-slate-400 font-medium">
                <strong>Paradigm:</strong> Iterative Augmentation. <br/>
                An implementation of Ford-Fulkerson using Breadth-First Search (BFS) to find augmenting paths. Guarantees termination in polynomial time ($O(VE^2)$) by picking the shortest path in terms of edge count.
              </p>
            </div>

            {/* Max-Flow Min-Cut Theorem */}
            <div className="p-5 bg-slate-800/40 rounded-2xl border border-slate-700/20 space-y-3">
              <h4 className="text-sm font-bold text-emerald-300 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" /> Max-Flow Min-Cut Theorem
              </h4>
              <p className="text-xs leading-relaxed text-slate-400 font-medium">
                States that the maximum amount of flow passing from a source to a sink is equal to the total capacity of the edges in the minimum cut, which is the smallest set of edges that, when removed, disconnects the source and sink.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'pseudocode' && (
          <div className="space-y-6">
            {/* Dijkstra Pseudocode */}
            <div className="p-5 bg-slate-800/40 rounded-2xl border border-slate-700/20 space-y-3">
              <h4 className="text-xs font-bold text-purple-300 uppercase tracking-widest">Dijkstra SSSP</h4>
              <pre className="text-[10px] text-slate-300 font-mono bg-slate-900/60 p-4 rounded-xl overflow-x-auto leading-relaxed border border-slate-800">
{`dijkstra(G, s):
  dist = fill(inf)
  dist[s] = 0
  Q = min_priority_queue(nodes)
  
  while Q not empty:
    u = Q.extract_min()
    for neighbor v of u:
      alt = dist[u] + weight(u, v)
      if alt < dist[v]:
        dist[v] = alt
        prev[v] = u
        Q.decrease_key(v, alt)`}
              </pre>
            </div>

            {/* Kruskal MST Pseudocode */}
            <div className="p-5 bg-slate-800/40 rounded-2xl border border-slate-700/20 space-y-3">
              <h4 className="text-xs font-bold text-amber-300 uppercase tracking-widest">Kruskal MST</h4>
              <pre className="text-[10px] text-slate-300 font-mono bg-slate-900/60 p-4 rounded-xl overflow-x-auto leading-relaxed border border-slate-800">
{`kruskal(G):
  A = empty_set()
  dsu = make_disjoint_sets(nodes)
  sort(edges by weight)
  
  for edge (u, v) in edges:
    if dsu.find(u) != dsu.find(v):
      A = A union {(u, v)}
      dsu.union(u, v)
  return A`}
              </pre>
            </div>

            {/* Edmonds-Karp Pseudocode */}
            <div className="p-5 bg-slate-800/40 rounded-2xl border border-slate-700/20 space-y-3">
              <h4 className="text-xs font-bold text-cyan-300 uppercase tracking-widest">Edmonds-Karp Max-Flow</h4>
              <pre className="text-[10px] text-slate-300 font-mono bg-slate-900/60 p-4 rounded-xl overflow-x-auto leading-relaxed border border-slate-800">
{`edmonds_karp(G, s, t):
  flow = 0
  while BFS_shortest_path(s, t) exists as P:
    f_path = min(residual_capacity in P)
    for edge (u, v) in P:
      flowMatrix[u][v] += f_path
      flowMatrix[v][u] -= f_path
    flow += f_path
  return flow`}
              </pre>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

