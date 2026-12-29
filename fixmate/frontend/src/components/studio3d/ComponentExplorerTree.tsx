import React, { useState, useMemo } from 'react';
import {
  Layers,
  Search,
  Eye,
  ChevronRight,
  ChevronDown,
  Cpu,
  Battery,
  Camera,
  Shield,
  Smartphone,
  Wrench,
  CheckCircle2,
  FolderTree,
  X
} from 'lucide-react';
import type { ComponentDefinition } from '@fixmate/model';

interface Props {
  components: ComponentDefinition[];
  selectedComponentId: string | null;
  onSelectComponent: (id: string | null) => void;
  accentColor: string;
  isOpen: boolean;
  onToggleOpen: () => void;
  onIsolateComponent?: (id: string | null) => void;
  isolatedComponentId?: string | null;
}

export const ComponentExplorerTree: React.FC<Props> = ({
  components,
  selectedComponentId,
  onSelectComponent,
  accentColor,
  isOpen,
  onToggleOpen,
  onIsolateComponent,
  isolatedComponentId
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [collapsedTiers, setCollapsedTiers] = useState<Record<string, boolean>>({});

  const toggleTier = (tierName: string) => {
    setCollapsedTiers(prev => ({ ...prev, [tierName]: !prev[tierName] }));
  };

  // Group components by hierarchy tier
  const tiers = useMemo(() => {
    const map: Record<string, { label: string; icon: any; items: ComponentDefinition[] }> = {
      display: { label: 'Display & Glass Tier', icon: Smartphone, items: [] },
      midplate: { label: 'Structural Midframe & Shielding', icon: Shield, items: [] },
      motherboard: { label: 'Logic Board & Processing Silicon', icon: Cpu, items: [] },
      battery: { label: 'Power & Battery Storage', icon: Battery, items: [] },
      camera: { label: 'Optics & Camera Modules', icon: Camera, items: [] },
      frame: { label: 'Enclosure, Chassis & Fasteners', icon: Wrench, items: [] }
    };

    components.forEach(comp => {
      const sub = comp.subsystem || 'frame';
      if (sub.includes('display') || sub.includes('glass')) {
        map.display.items.push(comp);
      } else if (sub.includes('mid') || sub.includes('bracket') || sub.includes('shield')) {
        map.midplate.items.push(comp);
      } else if (sub.includes('motherboard') || sub.includes('board') || sub.includes('chip') || sub.includes('soc')) {
        map.motherboard.items.push(comp);
      } else if (sub.includes('battery') || sub.includes('power')) {
        map.battery.items.push(comp);
      } else if (sub.includes('camera') || sub.includes('lens') || sub.includes('sensor')) {
        map.camera.items.push(comp);
      } else {
        map.frame.items.push(comp);
      }
    });

    return map;
  }, [components]);

  // Filter components
  const filteredTiers = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const result: typeof tiers = { ...tiers };

    Object.keys(result).forEach(key => {
      let items = result[key].items;
      if (activeCategory !== 'all' && key !== activeCategory) {
        items = [];
      } else if (q.length > 0) {
        items = items.filter(c =>
          c.name.toLowerCase().includes(q) ||
          c.id.toLowerCase().includes(q) ||
          c.classification.toLowerCase().includes(q)
        );
      }
      result[key] = { ...result[key], items };
    });

    return result;
  }, [tiers, searchQuery, activeCategory]);

  // The studio's left tool palette owns the Components trigger, so the drawer
  // does not need a second button that collides with the breadcrumb.
  if (!isOpen) return null;

  return (
    <div className="absolute left-4 top-4 bottom-4 w-72 md:w-80 bg-white/95 border border-studio-border rounded-2xl shadow-md backdrop-blur-xl z-20 flex flex-col overflow-hidden select-none">
      {/* Header */}
      <div className="p-3.5 border-b border-studio-border flex items-center justify-between bg-studio-surface">
        <div className="flex items-center gap-2">
          <FolderTree className="w-4 h-4 text-studio-accent" />
          <h3 className="font-semibold text-studio-text text-xs tracking-wide uppercase font-mono">
            Assembly Explorer
          </h3>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white text-studio-text font-medium border border-studio-border">
            {components.length}
          </span>
        </div>
        <button
          onClick={onToggleOpen}
          className="p-1 rounded-lg text-studio-muted hover:text-studio-text hover:bg-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Search Bar */}
      <div className="p-3 border-b border-studio-border bg-white">
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-studio-muted" />
          <input
            type="text"
            placeholder="Filter components (e.g. Battery, A18, Camera)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-studio-surface border border-studio-border rounded-lg pl-8 pr-3 py-1.5 text-xs text-studio-text placeholder-studio-muted focus:outline-none focus:border-studio-accent transition-colors"
          />
        </div>

        {/* Quick Category Filters */}
        <div className="flex items-center gap-1 mt-2 overflow-x-auto pb-0.5 scrollbar-none text-[10px] font-mono">
          {['all', 'display', 'motherboard', 'battery', 'camera', 'frame'].map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-2 py-0.5 rounded capitalize whitespace-nowrap transition-colors ${
                activeCategory === cat
                  ? 'bg-studio-accent text-white font-medium shadow-sm'
                  : 'text-studio-muted hover:text-studio-text bg-studio-surface border border-studio-border'
              }`}
            >
              {cat === 'all' ? 'All' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Hierarchical Tree List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2 text-xs">
        {Object.entries(filteredTiers).map(([key, tier]) => {
          if (tier.items.length === 0) return null;
          const isCollapsed = Boolean(collapsedTiers[key]);
          const TierIcon = tier.icon;

          return (
            <div key={key} className="rounded-xl border border-studio-border overflow-hidden bg-white shadow-sm">
              <button
                onClick={() => toggleTier(key)}
                className="w-full px-3 py-2 flex items-center justify-between text-left hover:bg-studio-surface transition-colors"
              >
                <div className="flex items-center gap-2">
                  <TierIcon className="w-3.5 h-3.5 text-studio-accent" />
                  <span className="font-medium text-studio-text text-[11px]">{tier.label}</span>
                  <span className="text-[10px] text-studio-muted font-mono">({tier.items.length})</span>
                </div>
                {isCollapsed ? <ChevronRight className="w-3.5 h-3.5 text-studio-muted" /> : <ChevronDown className="w-3.5 h-3.5 text-studio-muted" />}
              </button>

              {!isCollapsed && (
                <div className="p-1 space-y-1 border-t border-studio-border">
                  {tier.items.map(comp => {
                    const isSelected = selectedComponentId === comp.id;
                    const isIsolated = isolatedComponentId === comp.id;

                    return (
                      <div
                        key={comp.id}
                        className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-studio-accent/10 text-studio-accent border border-studio-accent/30 font-medium'
                            : 'hover:bg-studio-surface text-studio-text'
                        }`}
                        onClick={() => onSelectComponent(comp.id)}
                      >
                        <div className="flex items-center gap-2 truncate pr-2">
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isSelected ? 'bg-studio-accent' : 'bg-studio-border'}`} />
                          <span className="truncate text-[11px]">{comp.name}</span>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          {onIsolateComponent && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onIsolateComponent(isIsolated ? null : comp.id);
                              }}
                              title={isIsolated ? 'Show all components' : 'Isolate this part'}
                              className={`p-1 rounded hover:bg-studio-border/50 transition-colors ${isIsolated ? 'text-studio-accent font-bold' : 'text-studio-muted hover:text-studio-text'}`}
                            >
                              <Eye className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
