import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, TrendingUp, Plus, ArrowUpRight, CheckCircle2, LayoutGrid, Target } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Edge } from '@/lib/algorithms';

interface RecommendationsPanelProps {
  minCutEdges: Edge[];
  onApply: (edgeId: string, increase: number) => void;
  onPreview: (edgeId: string | null) => void;
  loading: boolean;
  optimizationStats?: {
    before: number;
    after: number;
    improvement: string;
    gapReduction: string;
    bottlenecksRemoved: number;
  };
}

export const RecommendationsPanel: React.FC<RecommendationsPanelProps> = ({ 
  minCutEdges, 
  onApply, 
  onPreview,
  loading,
  optimizationStats
}) => {
  const handleApply = (e: React.MouseEvent, edgeId: string) => {
    e.stopPropagation();
    onPreview(null);
    onApply(edgeId, 20);
  };

  return (
    <Card className="glass p-8 rounded-[2.5rem] border-none flex flex-col h-full bg-white/90 shadow-xl overflow-hidden">
      <div className="flex justify-between items-center mb-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-amber-500/10 rounded-xl flex items-center justify-center">
            <Zap className="w-6 h-6 text-amber-500 fill-amber-500" />
          </div>
          <h3 className="text-xl font-bold tracking-tight">Actionable Intelligence</h3>
        </div>
        {loading ? (
          <span className="text-[10px] bg-indigo-100 text-primary px-4 py-1.5 rounded-full font-bold uppercase tracking-widest animate-pulse">
            Neural Processing...
          </span>
        ) : (
          <span className="text-[10px] bg-amber-50 text-amber-600 px-4 py-1.5 rounded-full font-bold uppercase tracking-widest border border-amber-100">
            Live Analysis
          </span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto space-y-5 pr-2 custom-scrollbar">
        <AnimatePresence mode="popLayout" initial={false}>
          {optimizationStats && (
            <motion.div
              key="stats-summary"
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -10 }}
              className="p-8 bg-emerald-50/50 border border-emerald-100 rounded-[2rem] mb-6 shadow-sm"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-emerald-100 rounded-xl">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                </div>
                <p className="text-lg font-bold text-emerald-900">Optimization Cycle Complete</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mt-6">
                <div className="p-4 bg-white rounded-2xl border border-emerald-100">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Throughput</p>
                  <p className="text-xl font-bold text-emerald-600">+{optimizationStats.improvement}</p>
                </div>
                <div className="p-4 bg-white rounded-2xl border border-emerald-100">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Efficiency Gap</p>
                  <p className="text-xl font-bold text-emerald-600">-{optimizationStats.gapReduction}</p>
                </div>
              </div>

              <p className="text-xs text-emerald-700/80 leading-relaxed mt-6 font-medium">
                The AI engine has successfully reconfigured <span className="font-bold">{optimizationStats.bottlenecksRemoved}</span> high-friction points.
              </p>
              
              <Button 
                variant="outline" 
                className="w-full mt-4 rounded-xl border-emerald-200 text-emerald-600 hover:bg-emerald-100 hover:text-emerald-700"
                onClick={() => window.location.reload()} // Simple way to clear stats but keep current state usually requires a reset call from props
              >
                Start New Analysis
              </Button>
            </motion.div>
          )}

          {!optimizationStats && minCutEdges.length > 0 ? (
            minCutEdges.map((edge) => (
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
                className="group p-6 bg-white border border-slate-100 rounded-[2rem] hover:border-primary/20 hover:shadow-xl transition-all duration-300 cursor-default"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                      <p className="text-[10px] font-bold text-rose-500 uppercase tracking-[0.2em]">Critical Bottleneck</p>
                    </div>
                    <p className="text-base font-bold text-slate-800 tracking-tight">
                      {edge.source} <ArrowUpRight className="inline w-3 h-3 mx-1 text-slate-300" /> {edge.target}
                    </p>
                  </div>
                  <div className="p-3 bg-rose-50 text-rose-500 rounded-2xl group-hover:rotate-12 transition-transform">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                </div>

                <p className="text-xs text-slate-500 mb-6 leading-relaxed">
                  Expanding this route's capacity by <span className="font-bold text-slate-800 tracking-tight">+20 units</span> would resolve congestion at the <span className="font-medium">{edge.source}</span> hub.
                </p>

                <div className="flex gap-3">
                  <Button 
                    size="sm" 
                    disabled={loading}
                    className="flex-1 h-11 rounded-2xl bg-primary text-white hover:bg-primary/90 transition-all border-none font-bold text-xs shadow-lg shadow-primary/10"
                    onClick={(e) => handleApply(e, edge.id)}
                  >
                    Apply Upgrade <Zap className="w-3 h-3 ml-2" />
                  </Button>
                </div>
              </motion.div>
            ))
          ) : !optimizationStats && (
            <motion.div 
              key="no-bottlenecks"
              initial={{ opacity: 0, scale: 0.9 }} 
              animate={{ opacity: 1, scale: 1 }} 
              className="flex flex-col items-center justify-center h-64 text-center px-12"
            >
              <div className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-[2rem] flex items-center justify-center mb-6 shadow-sm">
                <Target className="w-10 h-10" />
              </div>
              <p className="text-base font-bold text-slate-800 mb-2">Network Breathing Normally</p>
              <p className="text-xs font-medium text-slate-400 leading-relaxed italic">No active bottlenecks detected. Flow is currently meeting current demand targets.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-10 pt-8 border-t border-slate-100 shrink-0">
        <div className="p-6 bg-slate-50 rounded-[2rem] flex items-center justify-between border border-slate-100/50">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Plus className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800">New Cluster Expansion</p>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Topology Design</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" className="rounded-2xl h-11 w-11 hover:bg-primary/10 hover:text-primary transition-colors">
            <LayoutGrid className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </Card>
  );
};
