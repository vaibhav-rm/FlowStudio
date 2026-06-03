import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, TrendingUp, Plus, ArrowUpRight, X } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Edge } from '@/lib/algorithms';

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
  return (
    <Card className="glass p-6 rounded-[2.5rem] border-none flex flex-col h-full">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-bold flex items-center gap-2">
          <Zap className="w-5 h-5 text-amber-500" /> Actionable Insights
        </h3>
        <span className="text-[10px] bg-amber-100 text-amber-700 px-2 py-1 rounded-full font-bold uppercase">
          AI Suggest
        </span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pr-2">
        <AnimatePresence mode="popLayout">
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
                className="group p-4 bg-white/40 border border-white/60 rounded-3xl hover:bg-white/80 transition-all cursor-default"
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Bottleneck Found</p>
                    <p className="text-sm font-bold text-slate-800">{edge.source} → {edge.target}</p>
                  </div>
                  <div className="p-2 bg-rose-50 text-rose-500 rounded-xl">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                </div>

                <p className="text-xs text-slate-500 mb-4">
                  Increasing this route's capacity by 50% will reduce network pressure by 12%.
                </p>

                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    className="flex-1 rounded-2xl bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all border-none"
                    onClick={() => onApply(edge.id, 20)}
                  >
                    Apply Upgrade <ArrowUpRight className="w-3 h-3 ml-1" />
                  </Button>
                </div>
              </motion.div>
            ))
          ) : (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 0.5 }} 
              className="flex flex-col items-center justify-center h-48 text-center"
            >
              <div className="p-4 bg-emerald-50 text-emerald-500 rounded-full mb-4">
                <Plus className="w-6 h-6" />
              </div>
              <p className="text-sm font-medium text-slate-500 italic">No critical bottlenecks. The network is breathing smoothly.</p>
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
              <p className="text-xs font-bold text-slate-800">New Infrastructure</p>
              <p className="text-[10px] text-slate-400">Add Warehouse Node</p>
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
