"use client";

import React, { useState } from 'react';
import { 
  Package, 
  MapPin, 
  Plus, 
  Truck, 
  Search,
  ArrowRightLeft,
  X,
  Target
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Node, Edge } from '@/lib/algorithms';
import { Badge } from '@/components/ui/badge';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';

interface AppSidebarProps {
  nodes: Node[];
  edges: Edge[];
  onAddNode: (node: Omit<Node, 'id'>) => void;
  onAddEdge: (edge: Omit<Edge, 'id'>) => void;
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string | null) => void;
}

export function AppSidebar({ nodes, edges, onAddNode, onAddEdge, selectedNodeId, onSelectNode }: AppSidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredNodes = nodes.filter(n => n.name.toLowerCase().includes(searchQuery.toLowerCase()));
  const selectedNode = nodes.find(n => n.id === selectedNodeId);
  const nodeEdges = edges.filter(e => e.source === selectedNodeId || e.target === selectedNodeId);

  return (
    <Card className="glass p-8 rounded-[2.5rem] border-none flex flex-col h-full bg-white/90 shadow-xl overflow-hidden">
      <div className="flex justify-between items-center mb-8">
        <h3 className="text-xl font-bold flex items-center gap-3 tracking-tight">
          <Package className="w-6 h-6 text-primary" /> Network Explorer
        </h3>
        <span className="text-[10px] bg-slate-100 text-slate-500 px-4 py-1.5 rounded-full font-bold uppercase tracking-widest border border-slate-200">
          Inventory
        </span>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <Input 
          placeholder="Search global nodes..." 
          className="pl-10 bg-slate-50 border-slate-100 h-12 rounded-2xl text-sm" 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <ScrollArea className="flex-1 -mr-4 pr-4">
        {selectedNode ? (
          <div className="space-y-6 pb-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-[10px] font-bold uppercase text-slate-400 tracking-widest">Node Focus</p>
              <Button variant="ghost" size="icon" className="w-8 h-8 rounded-full" onClick={() => onSelectNode(null)}>
                <X className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/10">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-xl shadow-sm border border-primary/5">
                   {selectedNode.type === 'Supplier' && '🚢'}
                   {selectedNode.type === 'Factory' && '🏗️'}
                   {selectedNode.type === 'Warehouse' && '🏢'}
                   {selectedNode.type === 'Distribution Center' && '📦'}
                   {selectedNode.type === 'Retail Store' && '🏪'}
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 leading-tight">{selectedNode.name}</h4>
                  <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">{selectedNode.type}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Badge variant="secondary" className="bg-white text-[10px] font-bold">{nodeEdges.length} Routes</Badge>
                <Badge variant="outline" className="text-[10px] border-primary/20 text-primary font-bold">Active</Badge>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-[10px] text-slate-400 font-bold uppercase px-1 tracking-widest">Operational Routes</p>
              {nodeEdges.length > 0 ? nodeEdges.map(edge => (
                <div key={edge.id} className="p-5 bg-white border border-slate-100 rounded-[1.5rem] flex items-center justify-between shadow-sm group hover:border-primary/20 transition-all">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-slate-50 rounded-xl group-hover:bg-primary/5 transition-colors">
                      <Truck className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-slate-700 block">
                        {edge.source === selectedNode.id ? `To: ${nodes.find(n => n.id === edge.target)?.name}` : `From: ${nodes.find(n => n.id === edge.source)?.name}`}
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium uppercase">Primary Path</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-emerald-500 block">{edge.capacity}</span>
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter">Units/hr</span>
                  </div>
                </div>
              )) : (
                <div className="p-10 text-center bg-slate-50 rounded-[2rem] border border-dashed border-slate-200">
                  <Target className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-xs font-bold text-slate-400">No Active Connections</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-[10px] font-bold uppercase text-slate-400 tracking-widest px-1 mb-2">Network Inventory</p>
            {filteredNodes.map((node) => (
              <button 
                key={node.id}
                onClick={() => onSelectNode(node.id)}
                className="w-full text-left p-4 bg-slate-50 border border-transparent rounded-[1.5rem] hover:bg-white hover:border-primary/20 hover:shadow-lg transition-all flex items-center justify-between group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-lg border border-slate-100 group-hover:rotate-6 transition-transform">
                    {node.type === 'Supplier' && '🚢'}
                    {node.type === 'Factory' && '🏗️'}
                    {node.type === 'Warehouse' && '🏢'}
                    {node.type === 'Distribution Center' && '📦'}
                    {node.type === 'Retail Store' && '🏪'}
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-700 block">{node.name}</span>
                    <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">{node.type}</span>
                  </div>
                </div>
                <div className="w-8 h-8 rounded-full bg-white border border-slate-100 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                   <Target className="w-3 h-3 text-primary" />
                </div>
              </button>
            ))}
            {filteredNodes.length === 0 && (
              <div className="p-10 text-center bg-slate-50 rounded-[2rem] border border-dashed border-slate-200">
                <Search className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-xs font-bold text-slate-400">No nodes match your search</p>
              </div>
            )}
          </div>
        )}
      </ScrollArea>

      <div className="mt-8 pt-8 border-t border-slate-100 grid grid-cols-2 gap-4">
        <AddNodeDialog onAdd={onAddNode} />
        <AddRouteDialog nodes={nodes} onAdd={onAddEdge} />
      </div>
    </Card>
  );
}

function AddNodeDialog({ onAdd }: { onAdd: (node: Omit<Node, 'id'>) => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState<Node['type']>('Warehouse');
  const [error, setError] = useState('');

  const handleDeploy = () => {
    if (!name.trim()) {
      setError('Node label is required.');
      return;
    }
    onAdd({ name: name.trim(), type, x: 500, y: 350 });
    setName('');
    setType('Warehouse');
    setError('');
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setError(''); }}>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full rounded-2xl h-14 text-xs font-bold uppercase border-slate-200 bg-slate-50 hover:bg-white transition-all">
          <Plus className="w-4 h-4 mr-2" /> Add Node
        </Button>
      </DialogTrigger>
      <DialogContent className="rounded-[2.5rem] border-none shadow-2xl p-8 max-w-md">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl tracking-tight">Register Logistics Node</DialogTitle>
        </DialogHeader>
        <div className="space-y-6 py-6">
          <div className="space-y-3">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Node Label</Label>
            <Input 
              value={name} 
              onChange={e => { setName(e.target.value); setError(''); }} 
              placeholder="e.g. Central Warehouse Gamma" 
              className="h-12 rounded-xl bg-slate-50 border-slate-100"
              onKeyDown={e => e.key === 'Enter' && handleDeploy()}
            />
            {error && <p className="text-xs text-rose-500 font-medium">{error}</p>}
          </div>
          <div className="space-y-3">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Operational Type</Label>
            <Select value={type} onValueChange={(v: any) => setType(v)}>
              <SelectTrigger className="h-12 rounded-xl bg-slate-50 border-slate-100">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-2xl border-none shadow-xl">
                <SelectItem value="Supplier">Supplier</SelectItem>
                <SelectItem value="Factory">Factory</SelectItem>
                <SelectItem value="Warehouse">Warehouse</SelectItem>
                <SelectItem value="Distribution Center">Distribution Center</SelectItem>
                <SelectItem value="Retail Store">Retail Store</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button 
            className="w-full rounded-[1.25rem] h-14 bg-primary text-white font-bold text-base shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all border-none" 
            onClick={handleDeploy}
          >
            Deploy Node
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function AddRouteDialog({ nodes, onAdd }: { nodes: Node[], onAdd: (edge: Omit<Edge, 'id'>) => void }) {
  const [open, setOpen] = useState(false);
  const [source, setSource] = useState('');
  const [target, setTarget] = useState('');
  const [capacity, setCapacity] = useState('50');
  const [error, setError] = useState('');

  const handleActivate = () => {
    if (!source) { setError('Please select a source node.'); return; }
    if (!target) { setError('Please select a destination node.'); return; }
    if (source === target) { setError('Source and destination must be different nodes.'); return; }
    const cap = parseInt(capacity);
    if (isNaN(cap) || cap <= 0) { setError('Capacity must be a positive number.'); return; }

    onAdd({ 
      source, 
      target, 
      capacity: cap, 
      cost: 10, 
      distance: 100, 
      deliveryTime: 5 
    });
    setSource('');
    setTarget('');
    setCapacity('50');
    setError('');
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setError(''); }}>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full rounded-2xl h-14 text-xs font-bold uppercase border-slate-200 bg-slate-50 hover:bg-white transition-all">
          <ArrowRightLeft className="w-4 h-4 mr-2" /> Connect
        </Button>
      </DialogTrigger>
      <DialogContent className="rounded-[2.5rem] border-none shadow-2xl p-8 max-w-md">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl tracking-tight">Establish Supply Route</DialogTitle>
        </DialogHeader>
        <div className="space-y-6 py-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-3">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Source</Label>
              <Select value={source} onValueChange={v => { setSource(v); setError(''); }}>
                <SelectTrigger className="h-12 rounded-xl bg-slate-50 border-slate-100"><SelectValue placeholder="Origin" /></SelectTrigger>
                <SelectContent className="rounded-2xl border-none shadow-xl">
                  {nodes.map(n => <SelectItem key={n.id} value={n.id}>{n.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-3">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Target</Label>
              <Select value={target} onValueChange={v => { setTarget(v); setError(''); }}>
                <SelectTrigger className="h-12 rounded-xl bg-slate-50 border-slate-100"><SelectValue placeholder="Destination" /></SelectTrigger>
                <SelectContent className="rounded-2xl border-none shadow-xl">
                  {nodes.map(n => <SelectItem key={n.id} value={n.id}>{n.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          {error && <p className="text-xs text-rose-500 font-medium -mt-2">{error}</p>}
          <div className="space-y-3">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Initial Capacity (units/hr)</Label>
            <Input 
              type="number" 
              min="1"
              value={capacity} 
              onChange={e => { setCapacity(e.target.value); setError(''); }} 
              className="h-12 rounded-xl bg-slate-50 border-slate-100" 
            />
          </div>
          <Button 
            className="w-full rounded-[1.25rem] h-14 bg-primary text-white font-bold text-base shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all border-none" 
            onClick={handleActivate}
          >
            Activate Route
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
