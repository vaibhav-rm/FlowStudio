'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap, TrendingUp, ArrowUpRight,
  LayoutGrid, AlertTriangle,
  ShieldCheck, ArrowRight, Activity, CheckCircle2
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Edge, Node } from '@/lib/algorithms';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';

interface RecommendationsPanelProps {
  nodes: Node[];
  minCutEdges: Edge[];
  maxFlow: number;
  theoreticalPotential: number;
  onApply: (edgeId: string, increase: number) => void;
  onPreview: (edgeId: string | null) => void;
  loading: boolean;
}

export const RecommendationsPanel: React.FC<RecommendationsPanelProps> = ({
  nodes,
  minCutEdges,
  maxFlow,
  theoreticalPotential,
  onApply,
  onPreview,
  loading,
}) => {
  const [appliedEdges, setAppliedEdges] = useState<Set<string>>(new Set());

  const resolveName = (id: string) =>
    nodes.find(n => n.id === id)?.name ?? id;

  const handleApply = (e: React.MouseEvent, edge: Edge) => {
    e.stopPropagation();
    onPreview(null);
    // Compute exact boost needed: close the gap between flow and capacity,
    // plus a 10 u/hr buffer so this edge stops being a bottleneck immediately.
    const flowOnEdge = edge.flow ?? edge.capacity;
    const boost = Math.max(30, Math.ceil(flowOnEdge - edge.capacity) + 10);
    onApply(edge.id, boost);
    setAppliedEdges(prev => new Set(prev).add(edge.id));
    // Remove "applied" badge after 3 s so it can be applied again
    setTimeout(() => {
      setAppliedEdges(prev => {
        const next = new Set(prev);
        next.delete(edge.id);
        return next;
      });
    }, 3000);
  };

  return (
    <Card className="glass p-8 rounded-[2.5rem] border-none flex flex-col h-full bg-white/95 shadow-2xl overflow-hidden">
      {/* Header */}
      <div className="flex justify-between items-center mb-8 shrink-0">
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
            {minCutEdges.length > 0 && maxFlow < theoreticalPotential - 1 ? `${minCutEdges.length} Issue${minCutEdges.length > 1 ? 's' : ''}` : 'All Clear'}
          </Badge>
        )}
      </div>

      {/* Network efficiency bar */}
      {theoreticalPotential > 0 && (
        <div className="mb-5 shrink-0">
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Network Efficiency</span>
            <span className={`text-[10px] font-bold ${
              maxFlow >= theoreticalPotential * 0.95 ? 'text-emerald-500' :
              maxFlow >= theoreticalPotential * 0.7  ? 'text-amber-500'  : 'text-rose-500'
            }`}>
              {Math.round((maxFlow / theoreticalPotential) * 100)}% of {theoreticalPotential} u/hr
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                maxFlow >= theoreticalPotential * 0.95 ? 'bg-emerald-400' :
                maxFlow >= theoreticalPotential * 0.7  ? 'bg-amber-400'  : 'bg-rose-400'
              }`}
              style={{ width: `${Math.min(100, Math.round((maxFlow / theoreticalPotential) * 100))}%` }}
            />
          </div>
        </div>
      )}

      <ScrollArea className="flex-1 -mr-2 pr-4">
        <div className="space-y-5">
          <AnimatePresence mode="popLayout" initial={false}>
            {minCutEdges.length > 0 && maxFlow < theoreticalPotential - 1 ? (
              minCutEdges.map((edge) => {
                const sourceName = resolveName(edge.source);
                const targetName = resolveName(edge.target);
                const utilPct = edge.flow != null && edge.capacity > 0
                  ? Math.round((edge.flow / edge.capacity) * 100)
                  : 100;
                const wasApplied = appliedEdges.has(edge.id);

                return (
                  <motion.div
                    key={edge.id}
                    layout
                    initial={{ opacity: 0, x: 20, scale: 0.97 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95, x: -20 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 30, layout: { duration: 0.3 } }}
                    onMouseEnter={() => !loading && onPreview(edge.id)}
                    onMouseLeave={() => !loading && onPreview(null)}
                    className="group p-6 bg-white border border-slate-100 rounded-[2rem] hover:border-rose-200 hover:shadow-lg transition-all duration-300 cursor-default"
                  >
                    {/* Route header */}
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1 min-w-0 mr-3">
                        <div className="flex items-center gap-1.5 mb-2">
                          <AlertTriangle className="w-3 h-3 text-rose-500 shrink-0" />
                          <p className="text-[9px] font-bold text-rose-500 uppercase tracking-[0.2em]">Critical Bottleneck</p>
                        </div>
                        {/* Source → Target with real names */}
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-bold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-lg truncate max-w-[130px]">
                            {sourceName}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                          <span className="text-xs font-bold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-lg truncate max-w-[130px]">
                            {targetName}
                          </span>
                        </div>
                      </div>
                      <div className="p-2.5 bg-rose-50 text-rose-500 rounded-2xl group-hover:rotate-12 transition-transform shrink-0">
                        <TrendingUp className="w-5 h-5" />
                      </div>
                    </div>

                    {/* Capacity / Utilization bar */}
                    <div className="mb-5">
                      <div className="flex justify-between items-center mb-1.5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Utilization</span>
                        <span className="text-[10px] font-bold text-rose-500">{utilPct}%</span>
                      </div>
                      <Progress
                        value={utilPct}
                        className="h-2 rounded-full bg-slate-100"
                      />
                      <div className="flex justify-between mt-1.5">
                        <span className="text-[9px] text-slate-400 font-medium">
                          Flow: <span className="font-bold text-slate-600">{edge.flow ?? '—'}</span>
                        </span>
                        <span className="text-[9px] text-slate-400 font-medium">
                          Cap: <span className="font-bold text-slate-600">{edge.capacity} u/hr</span>
                        </span>
                      </div>
                    </div>

                    {/* Analysis note */}
                    <div className="p-3.5 bg-rose-50/60 rounded-xl mb-5 border border-rose-100/60">
                      <p className="text-[11px] text-rose-800 leading-relaxed font-medium">
                        <span className="font-bold">Analysis:</span> Saturated at {utilPct}% — acts as a single failure point. Upgrade adds +30 units/hr capacity.
                      </p>
                    </div>

                    {/* Action */}
                    <AnimatePresence mode="wait">
                      {wasApplied ? (
                        <motion.div
                          key="applied"
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0 }}
                          className="h-11 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center gap-2"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                          <span className="text-xs font-bold text-emerald-600">Upgrade Applied!</span>
                        </motion.div>
                      ) : (
                        <motion.div key="btn" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                          <Button
                            size="sm"
                            disabled={loading}
                            className="w-full h-11 rounded-2xl bg-primary text-white hover:bg-primary/90 transition-all border-none font-bold text-xs shadow-md shadow-primary/15"
                            onClick={(e) => handleApply(e, edge)}
                          >
                            Apply Upgrade <ArrowUpRight className="w-3.5 h-3.5 ml-1.5" />
                          </Button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })
            ) : (
              <motion.div
                key="no-bottlenecks"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center py-16 text-center px-8"
              >
                <div className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-[2.5rem] flex items-center justify-center mb-6 shadow-sm border border-emerald-100">
                  <ShieldCheck className="w-10 h-10" />
                </div>
                <p className="text-base font-bold text-slate-900 mb-1.5">Network Optimal</p>
                <p className="text-xs font-medium text-slate-400 leading-relaxed italic">
                  No critical bottlenecks detected. Global throughput is synchronized with demand.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </ScrollArea>

      {/* Footer */}
      <div className="mt-8 pt-6 border-t border-slate-100 shrink-0">
        <div className="p-5 bg-slate-50/60 rounded-[2rem] flex items-center justify-between border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/10">
              <Activity className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-800">Topology Simulation</p>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Global Supply Chain Mode</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" className="rounded-xl h-10 w-10 hover:bg-primary/10 hover:text-primary transition-colors">
            <LayoutGrid className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
};
