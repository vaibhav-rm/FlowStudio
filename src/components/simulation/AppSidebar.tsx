"use client";

import React, { useState } from 'react';
import { 
  Sidebar, 
  SidebarContent, 
  SidebarGroup, 
  SidebarGroupContent, 
  SidebarGroupLabel, 
  SidebarMenu, 
  SidebarMenuItem, 
  SidebarMenuButton,
  SidebarHeader,
  SidebarFooter
} from '@/components/ui/sidebar';
import { 
  Package, 
  MapPin, 
  Plus, 
  Info, 
  Truck, 
  Search,
  ArrowRightLeft,
  Settings,
  X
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

interface AppSidebarProps {
  nodes: Node[];
  edges: Edge[];
  onAddNode: (node: Omit<Node, 'id'>) => void;
  onAddEdge: (edge: Omit<Edge, 'id'>) => void;
  onSelectNode: (nodeId: string) => void;
}

export function AppSidebar({ nodes, edges, onAddNode, onAddEdge, onSelectNode }: AppSidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const filteredNodes = nodes.filter(n => n.name.toLowerCase().includes(searchQuery.toLowerCase()));
  const selectedNode = nodes.find(n => n.id === selectedNodeId);
  const nodeEdges = edges.filter(e => e.source === selectedNodeId || e.target === selectedNodeId);

  return (
    <Sidebar className="border-r border-slate-200">
      <SidebarHeader className="p-4 border-b border-slate-100">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white">
            <Package className="w-5 h-5" />
          </div>
          <span className="font-bold text-slate-800 tracking-tight">Navigation</span>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400" />
          <Input 
            placeholder="Search nodes..." 
            className="pl-9 bg-slate-50 border-none h-9 text-xs" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="px-4 text-[10px] font-bold uppercase text-slate-400 tracking-widest mb-2">Network Inventory</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {filteredNodes.map((node) => (
                <SidebarMenuItem key={node.id}>
                  <SidebarMenuButton 
                    onClick={() => {
                      setSelectedNodeId(node.id);
                      onSelectNode(node.id);
                    }}
                    isActive={selectedNodeId === node.id}
                    className="px-4 py-2 hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-primary/40" />
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-slate-700">{node.name}</span>
                        <span className="text-[10px] text-slate-400">{node.type}</span>
                      </div>
                    </div>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {selectedNode && (
          <SidebarGroup className="mt-4 border-t border-slate-100 pt-6">
            <SidebarGroupLabel className="px-4 flex justify-between items-center mb-4">
              <span className="text-[10px] font-bold uppercase text-slate-400 tracking-widest">Node Status</span>
              <Button variant="ghost" size="icon" className="w-6 h-6 rounded-full" onClick={() => setSelectedNodeId(null)}>
                <X className="w-3 h-3" />
              </Button>
            </SidebarGroupLabel>
            <div className="px-6 space-y-4">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <p className="text-[10px] text-slate-400 font-bold uppercase mb-2">Current Activity</p>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="bg-white text-[10px]">{nodeEdges.length} Connections</Badge>
                </div>
              </div>
              
              <div className="space-y-2">
                <p className="text-[10px] text-slate-400 font-bold uppercase px-1">Active Routes</p>
                {nodeEdges.map(edge => (
                  <div key={edge.id} className="p-3 bg-white border border-slate-100 rounded-xl flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-2">
                      <Truck className="w-3 h-3 text-primary" />
                      <span className="text-[10px] font-medium text-slate-600">
                        {edge.source === selectedNode.id ? `To: ${nodes.find(n => n.id === edge.target)?.name}` : `From: ${nodes.find(n => n.id === edge.source)?.name}`}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-500">{edge.capacity} cap</span>
                  </div>
                ))}
              </div>
            </div>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter className="p-6 border-t border-slate-100 bg-slate-50/50">
        <div className="grid grid-cols-2 gap-3">
          <AddNodeDialog onAdd={onAddNode} />
          <AddRouteDialog nodes={nodes} onAdd={onAddEdge} />
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

function AddNodeDialog({ onAdd }: { onAdd: (node: Omit<Node, 'id'>) => void }) {
  const [name, setName] = useState('');
  const [type, setType] = useState<Node['type']>('Warehouse');

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full rounded-xl text-[10px] font-bold uppercase border-slate-200 bg-white">
          <Plus className="w-3 h-3 mr-2" /> Add Node
        </Button>
      </DialogTrigger>
      <DialogContent className="rounded-[2rem] border-none shadow-2xl">
        <DialogHeader>
          <DialogTitle className="font-headline text-xl">Register New Logistics Node</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Node Label</Label>
            <Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Central Warehouse Gamma" />
          </div>
          <div className="space-y-2">
            <Label>Operational Type</Label>
            <Select value={type} onValueChange={(v: any) => setType(v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Supplier">Supplier</SelectItem>
                <SelectItem value="Factory">Factory</SelectItem>
                <SelectItem value="Warehouse">Warehouse</SelectItem>
                <SelectItem value="Distribution Center">Distribution Center</SelectItem>
                <SelectItem value="Retail Store">Retail Store</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button 
            className="w-full rounded-2xl h-12 bg-primary text-white font-bold mt-4" 
            onClick={() => {
              onAdd({ name, type, x: 500, y: 350 });
              setName('');
            }}
          >
            Deploy Node
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function AddRouteDialog({ nodes, onAdd }: { nodes: Node[], onAdd: (edge: Omit<Edge, 'id'>) => void }) {
  const [source, setSource] = useState('');
  const [target, setTarget] = useState('');
  const [capacity, setCapacity] = useState('50');

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full rounded-xl text-[10px] font-bold uppercase border-slate-200 bg-white">
          <ArrowRightLeft className="w-3 h-3 mr-2" /> Connect
        </Button>
      </DialogTrigger>
      <DialogContent className="rounded-[2rem] border-none shadow-2xl">
        <DialogHeader>
          <DialogTitle className="font-headline text-xl">Establish Supply Route</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Source</Label>
              <Select value={source} onValueChange={setSource}>
                <SelectTrigger><SelectValue placeholder="Origin" /></SelectTrigger>
                <SelectContent>
                  {nodes.map(n => <SelectItem key={n.id} value={n.id}>{n.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Target</Label>
              <Select value={target} onValueChange={setTarget}>
                <SelectTrigger><SelectValue placeholder="Destination" /></SelectTrigger>
                <SelectContent>
                  {nodes.map(n => <SelectItem key={n.id} value={n.id}>{n.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Initial Capacity (units/hr)</Label>
            <Input type="number" value={capacity} onChange={e => setCapacity(e.target.value)} />
          </div>
          <Button 
            className="w-full rounded-2xl h-12 bg-primary text-white font-bold mt-4" 
            onClick={() => {
              onAdd({ 
                source, 
                target, 
                capacity: parseInt(capacity), 
                cost: 10, 
                distance: 100, 
                deliveryTime: 5 
              });
              setSource('');
              setTarget('');
            }}
          >
            Activate Route
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
