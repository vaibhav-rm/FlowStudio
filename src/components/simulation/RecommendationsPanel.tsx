
'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Zap, TrendingUp, Plus, ArrowUpRight, 
  LayoutGrid, Target, AlertTriangle, 
  ShieldCheck, ArrowRight, Activity
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Edge } from '@/lib/algorithms';
import { ScrollArea } from '@/components/ui/scroll-area';

interface RecommendationsPanelProps {
  minCutEdges: Edge[];
  onApply: (edgeId: string, increase: number) => void;
  onPreview: (edgeId: string | null) => void;
  loading: boolean;
}

export const RecommendationsPanel: React.FC<RecommendationsPanelProps> = ({ 
  minCutEdges, 
  onApply, 
  onPreview,
  loading
}) => {
  const handleApply = (e: React.MouseEvent, edgeId: string) => {
    e.stopPropagation();
    onPreview(null);
    onApply(edgeId, 30);
  };

  return (
    <Card className="glass p-8 rounded-[2.5rem] border-none flex flex-col h-full bg-white/95 shadow-2xl overflow-hidden border-primary/5">
      <div className="flex justify-between items-center mb-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-amber-500/10 rounded-2xl flex items-center justify-center border border-amber-500/20">
            <Zap className="w-7 h-7 text-amber-500 fill-amber-500" />
          </div>
          <div>
            <h3 className="text-xl font-bold tracking-tight">Action Intelligence</h3>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Continuous Analysis Mode</p>
          </div>
        </div>
        {loading ? (
          <Badge variant="outline" className="text-[10px] px-4 py-1.5 rounded-full font-bold uppercase tracking-widest animate-pulse bg-primary/5 text-primary border-primary/20">
            AI Thinking...
          </Badge>
        ) : (
          <Badge variant="outline" className="text-[10px] bg-emerald-50 text-emerald-600 px-4 py-1.5 rounded-full font-bold uppercase tracking-widest border border-emerald-100">
            Live Feed
          </Badge>
        )}
      </div>

      <ScrollArea className="flex-1 -mr-2 pr-4">
        <div className="space-y-6">
          <AnimatePresence mode="popLayout" initial={false}>
            {minCutEdges.length > 0 ? (
              minCutEdges.map((edge, index) => (
                <motion.div
                  key={edge.id}
                  layout
                  initial={{ opacity: 0, x: 20, scale: 0.98 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95, x: -20 }}
                  transition={{ 
                    type: "spring", 
                    stiffness: 400, 
                    damping: 30,
                    layout: { duration: 0.3 }
                  }}
                  onMouseEnter={() => !loading && onPreview(edge.id)}
                  onMouseLeave={() => !loading && onPreview(null)}
                  className="group p-6 bg-white border border-slate-100 rounded-[2.5rem] hover:border-primary/30 hover:shadow-xl transition-all duration-300 cursor-default"
                >
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <AlertTriangle className="w-3 h-3 text-rose-500" />
                        <p className="text-[9px] font-bold text-rose-500 uppercase tracking-[0.2em]">High Congestion Route</p>
                      </div>
                      <p className="text-sm font-bold text-slate-900 flex items-center gap-2">
                        {edge.source} <ArrowRight className="w-3 h-3 text-slate-300" /> {edge.target}
                      </p>
                    </div>
                    <div className="p-3 bg-rose-50 text-rose-500 rounded-2xl group-hover:rotate-12 transition-transform">
                      <TrendingUp className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-2xl mb-6">
                    <p className="text-[11px] text-slate-600 leading-relaxed font-medium">
                      <span className="font-bold text-slate-800 italic">Analysis:</span> This route is operating at <span className="text-rose-500 font-bold">100% capacity</span>. It acts as a single point of failure for the retail cluster.
                    </p>
                  </div>

                  <div className="flex gap-3">
                    <Button 
                      size="sm" 
                      disabled={loading}
                      className="flex-1 h-12 rounded-2xl bg-primary text-white hover:bg-primary/90 transition-all border-none font-bold text-xs shadow-lg shadow-primary/10"
                      onClick={(e) => handleApply(e, edge.id)}
                    >
                      Apply Upgrade <ArrowUpRight className="w-3 h-3 ml-2" />
                    </Button>
                  </div>
                </motion.div>
              ))
            ) : (
              <motion.div 
                key="no-bottlenecks"
                initial={{ opacity: 0, scale: 0.9 }} 
                animate={{ opacity: 1, scale: 1 }} 
                className="flex flex-col items-center justify-center py-20 text-center px-12"
              >
                <div className="w-24 h-24 bg-emerald-50 text-emerald-500 rounded-[3rem] flex items-center justify-center mb-8 shadow-sm border border-emerald-100">
                  <ShieldCheck className="w-12 h-12" />
                </div>
                <p className="text-lg font-bold text-slate-900 mb-2 font-headline">Network Optimal</p>
                <p className="text-xs font-medium text-slate-400 leading-relaxed italic">No critical bottlenecks detected. Global throughput is currently synchronized with demand.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </ScrollArea>

      <div className="mt-10 pt-8 border-t border-slate-100 shrink-0">
        <div className="p-6 bg-slate-50/50 rounded-[2.5rem] flex items-center justify-between border border-slate-100 group hover:border-primary/20 transition-colors">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/10">
              <Activity className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800">Advanced Topology Simulation</p>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Global Supply Chain Mode</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" className="rounded-2xl h-12 w-12 hover:bg-primary/10 hover:text-primary transition-colors">
            <LayoutGrid className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </Card>
  );
};
