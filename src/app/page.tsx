"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Truck, Navigation, Activity, Zap, ArrowRight, Settings, Info, BarChart3, Package, Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { NetworkGraph } from '@/components/simulation/NetworkGraph';
import { HealthFlower } from '@/components/simulation/HealthFlower';
import { useFlowSimulation } from '@/hooks/use-flow-simulation';
import { aiBottleneckRecommendations } from '@/ai/flows/ai-bottleneck-recommendations';

export default function FlowSenseApp() {
  const [view, setView] = useState<'landing' | 'simulation'>('landing');
  const { 
    nodes, edges, minCutEdges, maxFlow, isHeatmap, setIsHeatmap, 
    time, setTime, updateEdgeCapacity 
  } = useFlowSimulation();

  const [aiInsight, setAiInsight] = useState<any>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  const getAiRecommendations = async () => {
    if (minCutEdges.length === 0) return;
    setLoadingAi(true);
    try {
      const bottleneck = minCutEdges[0];
      const res = await aiBottleneckRecommendations({
        bottleneckId: bottleneck.id,
        routeDetails: {
          fromNode: bottleneck.source,
          toNode: bottleneck.target,
          currentCapacity: bottleneck.capacity,
          currentUtilization: (bottleneck.flow || 0) / bottleneck.capacity,
          type: 'road'
        },
        connectedNodes: [],
        networkThroughputBefore: maxFlow,
        impactDescription: 'Primary network bottleneck limiting retail capacity.'
      });
      setAiInsight(res.recommendations);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <main className="min-h-screen">
      <AnimatePresence mode="wait">
        {view === 'landing' ? (
          <LandingPage key="landing" onStart={() => setView('simulation')} />
        ) : (
          <SimulationDashboard 
            key="simulation" 
            nodes={nodes}
            edges={edges}
            minCutEdges={minCutEdges}
            maxFlow={maxFlow}
            isHeatmap={isHeatmap}
            setIsHeatmap={setIsHeatmap}
            time={time}
            setTime={setTime}
            updateEdgeCapacity={updateEdgeCapacity}
            aiInsight={aiInsight}
            loadingAi={loadingAi}
            getAiRecommendations={getAiRecommendations}
          />
        )}
      </AnimatePresence>
    </main>
  );
}

function LandingPage({ onStart }: { onStart: () => void }) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.1, filter: 'blur(20px)' }}
      className="relative w-full h-screen flex flex-col items-center justify-center bg-off-white overflow-hidden"
    >
      {/* Dynamic Background Elements */}
      <div className="absolute inset-0 pointer-events-none opacity-30">
        <BackgroundAnimation />
      </div>

      <div className="z-10 text-center px-6 max-w-4xl">
        <motion.h1 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-8xl font-headline font-bold text-slate-800 tracking-tight mb-4"
        >
          Flow<span className="text-blue-400">Sense</span>
        </motion.h1>
        <motion.h2 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-2xl font-light text-slate-500 mb-8"
        >
          Intelligent Supply Chain Bottleneck Detection & Network Optimization
        </motion.h2>
        <motion.p 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="text-lg text-slate-400 mb-12 max-w-xl mx-auto"
        >
          Visualizing congestion before it disrupts delivery. 
          Advanced graph theory and network flow intelligence for modern logistics.
        </motion.p>
        
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          <Button 
            onClick={onStart}
            size="lg" 
            className="rounded-full px-12 py-8 text-xl font-headline bg-primary text-primary-foreground hover:bg-primary/80 transition-all shadow-xl hover:shadow-2xl border-none"
          >
            Launch Network Simulation <ArrowRight className="ml-2 w-6 h-6" />
          </Button>
        </motion.div>
      </div>

      {/* Storytelling segments on scroll (simplified for demo) */}
      <motion.div 
        className="absolute bottom-10 left-0 right-0 flex justify-center space-x-8 text-slate-400 text-sm font-medium uppercase tracking-widest"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
      >
        <span>Maximize Flow</span>
        <div className="w-1 h-1 bg-slate-300 rounded-full mt-2" />
        <span>Detect Min-Cut</span>
        <div className="w-1 h-1 bg-slate-300 rounded-full mt-2" />
        <span>Optimize Infrastructure</span>
      </motion.div>
    </motion.div>
  );
}

function SimulationDashboard(props: any) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-8 max-w-[1600px] mx-auto grid grid-cols-12 gap-8"
    >
      {/* Header */}
      <header className="col-span-12 flex justify-between items-center mb-4">
        <div>
          <h1 className="text-4xl font-headline font-bold text-slate-800">Operational Hub</h1>
          <p className="text-slate-500">Live Logistics Digital Twin</p>
        </div>
        <div className="flex gap-4">
           <Button variant="outline" className="rounded-2xl glass"><Settings className="w-4 h-4 mr-2" /> Settings</Button>
           <Button variant="outline" className="rounded-2xl glass"><Info className="w-4 h-4 mr-2" /> Docs</Button>
        </div>
      </header>

      {/* Sidebar Controls */}
      <aside className="col-span-12 lg:col-span-3 space-y-6">
        <Card className="glass p-6 rounded-[30px] border-none">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2"><Zap className="w-5 h-5 text-yellow-500" /> Simulation Controls</h3>
          
          <div className="space-y-6">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium">Timeline Control</span>
                <span className="text-xs text-slate-400">T+{props.time}h</span>
              </div>
              <Slider value={[props.time]} onValueChange={(v) => props.setTime(v[0])} max={24} step={1} className="py-4" />
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Congestion Heatmap</span>
              <Switch checked={props.isHeatmap} onCheckedChange={props.setIsHeatmap} />
            </div>

            <div className="pt-4 border-t border-slate-100">
               <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Active Bottlenecks</h4>
               {props.minCutEdges.length > 0 ? (
                 <div className="space-y-3">
                    {props.minCutEdges.map((edge: any) => (
                      <div key={edge.id} className="p-3 bg-destructive/20 rounded-xl border border-destructive/50 flex justify-between items-center">
                        <div>
                          <p className="text-xs font-bold text-destructive-foreground uppercase">{edge.source} → {edge.target}</p>
                          <p className="text-[10px] text-slate-500">Capacity Restrictive</p>
                        </div>
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => props.updateEdgeCapacity(edge.id, 10)}>
                          <Zap className="w-3 h-3" />
                        </Button>
                      </div>
                    ))}
                    <Button 
                      className="w-full mt-2 rounded-xl bg-accent text-accent-foreground border-none" 
                      onClick={props.getAiRecommendations}
                      disabled={props.loadingAi}
                    >
                      {props.loadingAi ? "Analyzing..." : "AI Optimization reasoning"}
                    </Button>
                 </div>
               ) : (
                 <p className="text-sm text-slate-400 italic">No critical bottlenecks found.</p>
               )}
            </div>
          </div>
        </Card>

        <Card className="glass p-6 rounded-[30px] border-none flex flex-col items-center">
          <h3 className="text-lg font-bold mb-2 self-start">Network Vitals</h3>
          <HealthFlower 
            efficiency={0.75} 
            throughput={props.maxFlow / 100} 
            delays={0.2} 
            utilization={0.65} 
          />
          <div className="mt-4 grid grid-cols-2 gap-4 w-full">
            <div className="text-center p-3 bg-white/40 rounded-2xl">
              <p className="text-[10px] text-slate-400 uppercase font-bold">Max Throughput</p>
              <p className="text-lg font-bold">{props.maxFlow}</p>
            </div>
            <div className="text-center p-3 bg-white/40 rounded-2xl">
              <p className="text-[10px] text-slate-400 uppercase font-bold">Latency</p>
              <p className="text-lg font-bold">42ms</p>
            </div>
          </div>
        </Card>
      </aside>

      {/* Main Simulation View */}
      <section className="col-span-12 lg:col-span-6 space-y-6">
        <NetworkGraph 
          nodes={props.nodes} 
          edges={props.edges} 
          minCutEdges={props.minCutEdges}
          isHeatmap={props.isHeatmap}
          time={props.time}
        />
        
        <div className="grid grid-cols-3 gap-4">
          <StatCard icon={<Navigation className="text-blue-400" />} label="Avg Speed" value="45 km/h" />
          <StatCard icon={<Activity className="text-green-400" />} label="Flow Efficiency" value="92%" />
          <StatCard icon={<Package className="text-purple-400" />} label="In Transit" value="1,240 Units" />
        </div>
      </section>

      {/* Insights Panel */}
      <aside className="col-span-12 lg:col-span-3 space-y-6">
        <Card className="glass p-6 rounded-[30px] border-none overflow-hidden h-[600px] flex flex-col">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2"><BarChart3 className="w-5 h-5 text-indigo-500" /> Optimization Insights</h3>
          
          <div className="flex-1 overflow-y-auto pr-2 space-y-4">
            {props.aiInsight ? (
              props.aiInsight.map((rec: any, i: number) => (
                <motion.div 
                  initial={{ x: 20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: i * 0.1 }}
                  key={i} 
                  className="p-4 bg-white/50 rounded-2xl border border-white/40"
                >
                  <p className="text-[10px] font-bold text-indigo-400 uppercase mb-1">{rec.upgradeType.replace('_', ' ')}</p>
                  <p className="text-sm font-semibold mb-2">{rec.targetEntity}</p>
                  <p className="text-xs text-slate-500 mb-3">{rec.description}</p>
                  <div className="flex items-center gap-2 p-2 bg-green-50 rounded-lg">
                    <Zap className="w-3 h-3 text-green-500" />
                    <span className="text-[10px] font-bold text-green-600">{rec.expectedImpact} (+{Math.round(rec.impactPercentage * 100)}%)</span>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center p-8 opacity-40">
                <Layers className="w-12 h-12 mb-4" />
                <p className="text-sm">Trigger AI Analysis to see predictive infrastructure recommendations</p>
              </div>
            )}
          </div>
        </Card>
      </aside>
    </motion.div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <Card className="glass p-4 rounded-3xl border-none flex items-center gap-4">
      <div className="p-3 bg-white/50 rounded-2xl">{icon}</div>
      <div>
        <p className="text-[10px] font-bold text-slate-400 uppercase">{label}</p>
        <p className="text-lg font-bold text-slate-700">{value}</p>
      </div>
    </Card>
  );
}

function BackgroundAnimation() {
  return (
    <svg width="100%" height="100%" viewBox="0 0 1000 1000">
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: '#D9F0FF', stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: '#E9E2FF', stopOpacity: 1 }} />
        </linearGradient>
      </defs>
      <circle cx="200" cy="200" r="100" fill="url(#grad)" className="animate-pulse" />
      <circle cx="800" cy="800" r="150" fill="#DFF7E3" className="animate-bounce" style={{ animationDuration: '10s' }} />
      <circle cx="100" cy="800" r="80" fill="#FFE6D8" className="animate-pulse" style={{ animationDuration: '8s' }} />
    </svg>
  );
}
