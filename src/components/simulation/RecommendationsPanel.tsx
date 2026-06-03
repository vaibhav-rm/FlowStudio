
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, TrendingUp, Plus, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Edge } from '@/lib/algorithms';

interface RecommendationsPanelProps {
  minCutEdges: Edge[];
  onApply: (edgeId: string, increase: number) => void;
  onPreview: (edgeId: string | null) => void;
  loading: boolean;
  optimizationStats?: any;
}

export const RecommendationsPanel: React.FC<RecommendationsPanelProps> = ({ 
  minCutEdges, 
  onApply, 
  onPreview,
  loading,
  optimizationStats
}) => {
  return (
    <Card className="glass p-6 rounded-[2.5rem] border-none flex flex-col h-full bg-white shadow-lg">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-bold flex items-center gap-2">
          <Zap className="w-5 h-5 text-amber-500" /> Actionable Insights
        </h3>
        {loading ? (
          <span className="text-[10px] bg-indigo-100 text-primary px-3 py-1 rounded-full font-bold uppercase animate-pulse">
            Processing...
          </span>
        ) : (
          <span className="text-[10px] bg-amber-100 text-amber-700 px-3 py-1 rounded-full font-bold uppercase">
            AI Suggest
          </span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
        <AnimatePresence mode="popLayout">
          {optimizationStats && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-4 bg-emerald-50 border border-emerald-100 rounded-3xl mb-4"
            >
              <div className="flex items-center gap-3 mb-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                <p className="text-sm font-bold text-emerald-800">Network Optimized</p>
              </div>
              <p className="text-xs text-emerald-600 leading-relaxed">
                Global throughput increased by <span className="font-bold">{optimizationStats.improvement}</span>. 
                All identified critical bottlenecks have been mitigated.
              </p>
            </motion.div>
          )}

          {minCutEdges.length > 0 ? (
            minCutEdges.map((edge, i) => (
              <motion.div
                key={edge.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: i * 0.1 }}
                onMouseEnter={() => onPreview(edge.id)}
                onMouseLeave={() => onPreview(null)}
                className="group p-4 bg-slate-50 border border-slate-100 rounded-3xl hover:bg-white hover:border-primary/20 hover:shadow-md transition-all cursor-default"
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Critical Bottleneck</p>
                    <p className="text-sm font-bold text-slate-800">{edge.source} → {edge.target}</p>
                  </div>
                  <div className="p-2 bg-rose-50 text-rose-500 rounded-xl">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                </div>

                <p className="text-xs text-slate-500 mb-4">
                  Increasing this route's capacity by <span className="font-bold text-slate-700">+20 units</span> will reduce pressure on the upstream supplier.
                </p>

                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    disabled={loading}
                    className="flex-1 rounded-2xl bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all border-none font-bold"
                    onClick={() => onApply(edge.id, 20)}
                  >
                    Apply Fix <ArrowUpRight className="w-3 h-3 ml-1" />
                  </Button>
                </div>
              </motion.div>
            ))
          ) : !optimizationStats && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 0.5 }} 
              className="flex flex-col items-center justify-center h-48 text-center"
            >
              <div className="p-4 bg-emerald-50 text-emerald-500 rounded-full mb-4">
                <Plus className="w-6 h-6" />
              </div>
              <p className="text-sm font-medium text-slate-500 italic px-4">The network is currently breathing smoothly. No critical bottlenecks detected.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-6 pt-6 border-t border-slate-100">
        <div className="p-4 bg-slate-50 rounded-3xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center">
              <Plus className="w-4 h-4 text-indigo-600" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-800">New Cluster</p>
              <p className="text-[10px] text-slate-400">Expand DC Connectivity</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" className="rounded-full h-8 w-8 hover:bg-indigo-50">
            <Plus className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
};
