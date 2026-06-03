"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowRight, Activity, Zap, BarChart3, 
  Package, LayoutGrid, Maximize2, Settings2,
  ChevronDown, Layers, Map as MapIcon, HelpCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { NetworkGraph } from '@/components/simulation/NetworkGraph';
import { HealthFlower } from '@/components/simulation/HealthFlower';
import { RecommendationsPanel } from '@/components/simulation/RecommendationsPanel';
import { useFlowSimulation } from '@/hooks/use-flow-simulation';

export default function FlowSenseApp() {
  const [view, setView] = useState<'landing' | 'simulation'>('landing');
  const { 
    nodes, edges, minCutEdges, maxFlow, isHeatmap, setIsHeatmap, 
    updateEdgeCapacity, moveNode, updateNode, addNode, deleteNode,
    setPreviewRecId, previewRecId
  } = useFlowSimulation();

  const [selectedNode, setSelectedNode] = useState<any>(null);

  return (
    <main className="min-h-screen bg-[#f1f5f9] selection:bg-primary/20">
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
            onMoveNode={moveNode}
            onSelectNode={setSelectedNode}
            updateEdgeCapacity={updateEdgeCapacity}
            setPreviewRecId={setPreviewRecId}
            previewRecId={previewRecId}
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
          className="text-9xl font-headline font-bold text-slate-900 tracking-tighter mb-4"
        >
          Flow<span className="text-primary">Sense</span>
        </motion.h1>
        
        <motion.h2 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-3xl font-light text-slate-500 mb-12 max-w-2xl mx-auto leading-relaxed"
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
            Launch Operational Hub <ArrowRight className="ml-2 w-6 h-6 group-hover:translate-x-1 transition-transform" />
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

function SimulationDashboard(props: any) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-8 max-w-[1800px] mx-auto min-h-screen"
    >
      <header className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl font-headline font-bold text-slate-900 flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center text-white">
              <Layers className="w-6 h-6" />
            </div>
            Operational Digital Twin
          </h1>
          <p className="text-slate-500 font-medium ml-13">Regional Supply Chain Topology</p>
        </div>
        <div className="flex gap-4">
           <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-100">
             <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
             <span className="text-xs font-bold text-slate-600">Live Simulation</span>
           </div>
           <Button variant="outline" className="rounded-2xl glass hover:bg-white transition-all"><Settings2 className="w-4 h-4 mr-2" /> Global Config</Button>
           <Button variant="outline" className="rounded-2xl glass hover:bg-white transition-all"><HelpCircle className="w-4 h-4" /></Button>
        </div>
      </header>

      <div className="grid grid-cols-12 gap-8 items-start">
        {/* Left Control Panel */}
        <aside className="col-span-12 lg:col-span-3 space-y-6">
          <Card className="glass p-6 rounded-[2.5rem] border-none">
            <Accordion type="single" collapsible defaultValue="vitals">
              <AccordionItem value="vitals" className="border-none">
                <AccordionTrigger className="hover:no-underline py-0">
                  <h3 className="text-sm font-bold flex items-center gap-2">
                    <Activity className="w-4 h-4 text-primary" /> Network Vitals
                  </h3>
                </AccordionTrigger>
                <AccordionContent className="pt-6">
                  <div className="flex flex-col items-center">
                    <HealthFlower 
                      efficiency={0.88} 
                      throughput={props.maxFlow / 150} 
                      delays={0.15} 
                      utilization={0.55} 
                    />
                    <div className="grid grid-cols-2 gap-3 w-full mt-6">
                      <div className="p-4 bg-slate-50 rounded-3xl text-center">
                        <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">Max Flow</p>
                        <p className="text-xl font-headline font-bold text-slate-800">{props.maxFlow}</p>
                      </div>
                      <div className="p-4 bg-slate-50 rounded-3xl text-center">
                        <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">Health Score</p>
                        <p className="text-xl font-headline font-bold text-emerald-500">A+</p>
                      </div>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="controls" className="border-none pt-4">
                <AccordionTrigger className="hover:no-underline py-0">
                  <h3 className="text-sm font-bold flex items-center gap-2">
                    <Settings2 className="w-4 h-4 text-primary" /> Display Settings
                  </h3>
                </AccordionTrigger>
                <AccordionContent className="pt-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl">
                      <span className="text-xs font-bold text-slate-600">Congestion Heatmap</span>
                      <Button 
                        size="sm" 
                        variant={props.isHeatmap ? "default" : "outline"}
                        onClick={() => props.setIsHeatmap(!props.isHeatmap)}
                        className="rounded-xl h-8 text-[10px] font-bold uppercase"
                      >
                        {props.isHeatmap ? "Active" : "Disabled"}
                      </Button>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl">
                      <span className="text-xs font-bold text-slate-600">Show Terrain Map</span>
                      <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-none">ON</Badge>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </Card>

          <Card className="glass p-6 rounded-[2.5rem] border-none">
            <h3 className="text-sm font-bold mb-6 flex items-center gap-2">
              <LayoutGrid className="w-4 h-4 text-primary" /> Regional Nodes
            </h3>
            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
              {props.nodes.map((node: any) => (
                <div 
                  key={node.id} 
                  className="flex items-center justify-between p-3 bg-white/40 rounded-2xl hover:bg-white/80 transition-all cursor-pointer group"
                  onClick={() => props.onSelectNode(node)}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg opacity-80">{node.type === 'Supplier' ? '🏢' : node.type === 'Retail Store' ? '🏪' : '📦'}</span>
                    <div>
                      <p className="text-xs font-bold text-slate-800">{node.name}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">{node.type}</p>
                    </div>
                  </div>
                  <Maximize2 className="w-3 h-3 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              ))}
            </div>
          </Card>
        </aside>

        {/* Center Canvas */}
        <section className="col-span-12 lg:col-span-6 space-y-6">
          <div className="relative">
            <NetworkGraph 
              nodes={props.nodes} 
              edges={props.edges} 
              minCutEdges={props.minCutEdges}
              isHeatmap={props.isHeatmap}
              onMoveNode={props.onMoveNode}
              onSelectNode={props.onSelectNode}
              previewRecId={props.previewRecId}
            />
            
            <div className="absolute top-6 left-6 flex flex-col gap-2">
              <Badge className="bg-white/80 backdrop-blur-md text-slate-600 border-none px-4 py-2 rounded-2xl shadow-sm text-xs font-bold">
                <MapIcon className="w-3 h-3 mr-2" /> Northern Territory Canvas
              </Badge>
              <div className="flex gap-2">
                <Badge variant="outline" className="bg-white/40 backdrop-blur-md border-white/60 text-[10px] font-bold uppercase">Nodes: {props.nodes.length}</Badge>
                <Badge variant="outline" className="bg-white/40 backdrop-blur-md border-white/60 text-[10px] font-bold uppercase">Edges: {props.edges.length}</Badge>
              </div>
            </div>

            <div className="absolute bottom-6 left-6 right-6 grid grid-cols-4 gap-4">
              <StatCard label="In Transit" value="1,402" icon={<Package className="w-4 h-4 text-blue-500" />} />
              <StatCard label="Avg Efficiency" value="94.2%" icon={<Activity className="w-4 h-4 text-emerald-500" />} />
              <StatCard label="Active Bottlenecks" value={props.minCutEdges.length} icon={<Zap className="w-4 h-4 text-rose-500" />} />
              <StatCard label="Flow Velocity" value="88 km/h" icon={<BarChart3 className="w-4 h-4 text-indigo-500" />} />
            </div>
          </div>
        </section>

        {/* Right Intelligence Panel */}
        <aside className="col-span-12 lg:col-span-3 h-full">
          <RecommendationsPanel 
            minCutEdges={props.minCutEdges}
            onApply={props.updateEdgeCapacity}
            onPreview={props.setPreviewRecId}
            loading={false}
          />
        </aside>
      </div>
    </motion.div>
  );
}

function StatCard({ label, value, icon }: { label: string, value: string | number, icon: React.ReactNode }) {
  return (
    <div className="bg-white/60 backdrop-blur-md border border-white/60 p-4 rounded-3xl shadow-sm">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-white rounded-xl shadow-sm">{icon}</div>
        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{label}</p>
          <p className="text-lg font-headline font-bold text-slate-800 leading-none">{value}</p>
        </div>
      </div>
    </div>
  );
}
