import React, { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  Layers,
  Wrench,
  ShieldCheck,
  Cpu,
  ChevronRight,
  ExternalLink,
  Sparkles,
  Smartphone,
  Tablet,
  Laptop,
  Gamepad2,
  Watch,
  Headphones,
  Camera,
  RotateCcw,
  Box,
  Plane,
  Glasses,
  Home
} from 'lucide-react';
import { apiService, DeviceSummary, DeviceCategory, Manufacturer } from '../../services/api';
import { DevicePhotoAvailability } from './DevicePhotoAvailability';
import { ElasticFrame } from '../ui/ElasticFrame';
import { AssetStatusBadge } from './AssetStatusBadge';
import { resolvePhotoAvailability, type PhotoAvailability } from '../../services/photoPolicy';
import { isReferenceProfile } from '../../data/hardwareLab';

const getCardPhotoState = (device: DeviceSummary): PhotoAvailability => {
  if (device.hero_image_kind === 'CONCEPT') return 'CONCEPT';
  return resolvePhotoAvailability(device.hero_image, Boolean(device.hero_image));
};

interface Props {
  initialSearchQuery?: string;
  initialManufacturerId?: string;
  onManufacturerChange?: (manufacturerId: string) => void;
  onSearchChange?: (query: string) => void;
  onSelectDeviceFor3D: (deviceId: string, kinematicProfileId?: string) => void;
  onOpenRepairHub: (deviceId: string) => void;
  onOpenAIDiagnosis: (deviceId: string) => void;
  onOpenVideoTour?: (deviceId: string) => void;
}

export const DeviceExplorer: React.FC<Props> = ({
  initialSearchQuery = '',
  initialManufacturerId = '',
  onManufacturerChange,
  onSearchChange,
  onSelectDeviceFor3D,
  onOpenRepairHub,
  onOpenAIDiagnosis
}) => {
  const [categories, setCategories] = useState<DeviceCategory[]>([]);
  const [manufacturers, setManufacturers] = useState<Manufacturer[]>([]);
  const [devices, setDevices] = useState<DeviceSummary[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedManufacturer, setSelectedManufacturer] = useState<string>(initialManufacturerId || 'all');
  const [filterOnly3D, setFilterOnly3D] = useState<boolean>(false);

  useEffect(() => {
    if (initialSearchQuery !== undefined) {
      setSearchQuery(initialSearchQuery);
    }
  }, [initialSearchQuery]);

  useEffect(() => {
    setSelectedManufacturer(initialManufacturerId || 'all');
  }, [initialManufacturerId]);

  const handleBrandSelect = (manufacturerId: string) => {
    const next = manufacturerId || 'all';
    setSelectedManufacturer(next);
    setSearchQuery('');
    setSelectedCategory('all');
    onManufacturerChange?.(next === 'all' ? '' : next);
  };

  const handleUpdateSearch = (val: string) => {
    setSearchQuery(val);
    if (onSearchChange) {
      onSearchChange(val);
    }
  };

  // Load categories & manufacturers
  useEffect(() => {
    async function loadMetadata() {
      try {
        const [cats, mfgs] = await Promise.all([
          apiService.getCategories(),
          apiService.getManufacturers()
        ]);
        setCategories(cats);
        setManufacturers(mfgs);
      } catch (e) {
        console.error('Failed to load explorer metadata:', e);
      }
    }
    loadMetadata();
  }, []);

  // Fetch devices based on filters & search
  useEffect(() => {
    let isCancelled = false;
    async function fetchDevices() {
      setLoading(true);
      try {
        let results: DeviceSummary[] = [];
        if (searchQuery.trim().length > 0) {
          const res = await apiService.searchDevices(
            searchQuery.trim(),
            selectedCategory !== 'all' ? selectedCategory : undefined,
            selectedManufacturer !== 'all' ? selectedManufacturer : undefined
          );
          results = res.results;
        } else {
          results = await apiService.getDevices({
            category: selectedCategory !== 'all' ? selectedCategory : undefined,
            manufacturer: selectedManufacturer !== 'all' ? selectedManufacturer : undefined,
            has_3d: filterOnly3D ? true : undefined
          });
        }
        if (!isCancelled) {
          setDevices(results);
        }
      } catch (err) {
        console.error('Device query failed:', err);
      } finally {
        if (!isCancelled) setLoading(false);
      }
    }

    const timer = setTimeout(fetchDevices, 200);
    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery, selectedCategory, selectedManufacturer, filterOnly3D]);

  const selectedBrand = manufacturers.find((m) => m.id === selectedManufacturer);
  // Keep zero-device brands in the directory: each still has a separate brand
  // page, including the archive-only labels whose old draft model was removed.
  const activeBrands = manufacturers;

  const getCategoryIcon = (iconName: string) => {
    switch (iconName.toLowerCase()) {
      case 'smartphone': return <Smartphone className="w-4 h-4" />;
      case 'tablet': return <Tablet className="w-4 h-4" />;
      case 'laptop': return <Laptop className="w-4 h-4" />;
      case 'gamepad2': return <Gamepad2 className="w-4 h-4" />;
      case 'watch': return <Watch className="w-4 h-4" />;
      case 'headphones': return <Headphones className="w-4 h-4" />;
      case 'camera': return <Camera className="w-4 h-4" />;
      case 'plane': return <Plane className="w-4 h-4" />;
      case 'glasses': return <Glasses className="w-4 h-4" />;
      case 'home': return <Home className="w-4 h-4" />;
      case 'box': return <Box className="w-4 h-4" />;
      default: return <Cpu className="w-4 h-4" />;
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-studio-bg overflow-y-auto px-4 sm:px-6 lg:px-8 py-8 font-ui">
      <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col">
        {/* Apple Store Editorial Header & Search */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 pb-6 border-b border-studio-border/80">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2.5 mb-2">
              <span className="text-[11px] uppercase font-mono px-2.5 py-0.5 rounded-full bg-studio-accent/10 text-studio-accent border border-studio-accent/25 font-semibold tracking-wider">
                {selectedBrand ? 'Brand Catalogue' : 'Device Storefront'}
              </span>
              <span className="text-xs font-mono text-studio-muted tabular-nums">
                {devices.length} {devices.length === 1 ? 'Model' : 'Models'} Listed
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight leading-[1.1] text-studio-text">
              {selectedBrand ? `${selectedBrand.name}. ` : 'Devices. '}
              <span className="text-studio-muted font-semibold">
                {selectedBrand
                  ? `Explore verified ${selectedBrand.name} hardware records and repair guides.`
                  : 'Inspect 3D teardowns, parts and repair manuals.'}
              </span>
            </h1>
            {selectedBrand && (
              <button
                onClick={() => handleBrandSelect('all')}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-studio-accent hover:text-studio-accentHover transition-colors cursor-pointer"
              >
                <span>← Browse all brands</span>
              </button>
            )}
          </div>

          {/* Rounded Pill Search Bar */}
          <div className="relative min-w-[280px] sm:min-w-[340px] lg:max-w-sm w-full">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-studio-muted pointer-events-none" />
            <input
              type="text"
              placeholder="Search iPhone 16 Pro, Steam Deck, M31s..."
              value={searchQuery}
              onChange={(e) => handleUpdateSearch(e.target.value)}
              className="w-full h-11 bg-white border border-studio-border rounded-full pl-11 pr-16 text-sm text-studio-text placeholder-studio-muted focus:outline-none focus:border-studio-accent transition-all shadow-[0_2px_10px_rgba(0,0,0,0.03)]"
            />
            {searchQuery && (
              <button
                onClick={() => handleUpdateSearch('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-studio-muted hover:text-studio-text cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Apple-style Visual Category Showcase Shelf */}
        <div className="mb-7">
          <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`shrink-0 min-w-[112px] px-4 py-3 rounded-2xl border transition-all duration-200 flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-studio-accent text-white border-studio-accent shadow-[0_8px_20px_-8px_rgb(var(--studio-accent)/0.55)] -translate-y-0.5'
                  : 'bg-white border-studio-border/80 text-studio-text hover:border-studio-accent/40 hover:-translate-y-0.5 shadow-[0_2px_10px_rgba(0,0,0,0.03)]'
              }`}
            >
              <Cpu className={`w-5 h-5 ${selectedCategory === 'all' ? 'text-white' : 'text-studio-accent'}`} />
              <span className="text-xs font-semibold whitespace-nowrap">All Devices</span>
            </button>
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`shrink-0 min-w-[118px] px-4 py-3 rounded-2xl border transition-all duration-200 flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                    isSelected
                      ? 'bg-studio-accent text-white border-studio-accent shadow-[0_8px_20px_-8px_rgb(var(--studio-accent)/0.55)] -translate-y-0.5'
                      : 'bg-white border-studio-border/80 text-studio-text hover:border-studio-accent/40 hover:-translate-y-0.5 shadow-[0_2px_10px_rgba(0,0,0,0.03)]'
                  }`}
                >
                  <span className={isSelected ? 'text-white' : 'text-studio-text/80'}>
                    {getCategoryIcon(cat.icon)}
                  </span>
                  <span className="text-xs font-semibold whitespace-nowrap">{cat.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sleek Brand Pill Directory + Secondary Filter Controls */}
        <div className="mb-8 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-studio-text">Browse by brand</span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-white border border-studio-border text-studio-muted tabular-nums">
                {activeBrands.length}
              </span>
            </div>
            <span className="hidden sm:inline text-xs text-studio-muted">Each brand opens its dedicated catalogue</span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-none">
            <button
              onClick={() => handleBrandSelect('all')}
              className={`shrink-0 h-9 px-4 rounded-full border text-xs font-semibold transition-all duration-200 cursor-pointer ${
                selectedManufacturer === 'all'
                  ? 'bg-studio-dark text-white border-studio-dark shadow-xs'
                  : 'bg-white text-studio-text border-studio-border hover:border-studio-muted'
              }`}
            >
              All brands
            </button>
            {activeBrands.map((brand) => {
              const initials = brand.name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase();
              const isActive = selectedManufacturer === brand.id;
              return (
                <button
                  key={brand.id}
                  onClick={() => handleBrandSelect(brand.id)}
                  title={`Open ${brand.name} catalogue`}
                  className={`shrink-0 h-9 flex items-center gap-2 pl-1.5 pr-3.5 rounded-full border transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-studio-accent/10 border-studio-accent text-studio-text shadow-xs'
                      : 'bg-white border-studio-border text-studio-text hover:border-studio-muted'
                  }`}
                >
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                    isActive ? 'bg-studio-accent text-white' : 'bg-studio-surface text-studio-muted border border-studio-border/80'
                  }`}>
                    {initials || 'FX'}
                  </span>
                  <span className="text-xs font-semibold whitespace-nowrap">{brand.name}</span>
                  <span className="text-[10px] font-mono text-studio-muted tabular-nums">
                    {brand.device_count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Compact Filter Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-2 bg-white border border-studio-border px-3.5 h-9 rounded-full shadow-xs">
                <Filter className="w-3.5 h-3.5 text-studio-muted" />
                <span className="text-studio-muted">Brand:</span>
                <select
                  value={selectedManufacturer}
                  onChange={(e) => handleBrandSelect(e.target.value)}
                  className="bg-transparent text-studio-text font-semibold focus:outline-none cursor-pointer"
                >
                  <option value="all" className="bg-white text-studio-text">All Manufacturers</option>
                  {manufacturers.map((m) => (
                    <option key={m.id} value={m.id} className="bg-white text-studio-text">{m.name}</option>
                  ))}
                </select>
              </div>

              <label className="flex items-center gap-2 cursor-pointer bg-white border border-studio-border px-3.5 h-9 rounded-full hover:border-studio-muted transition-colors shadow-xs">
                <input
                  type="checkbox"
                  checked={filterOnly3D}
                  onChange={(e) => setFilterOnly3D(e.target.checked)}
                  className="rounded text-studio-accent focus:ring-0 bg-white border-studio-border cursor-pointer"
                />
                <span className="text-studio-text font-semibold">3D Teardown Available</span>
              </label>
            </div>

            <div className="text-studio-muted font-mono tabular-nums">
              Showing {devices.length} catalogue models
            </div>
          </div>
        </div>

        {/* Apple Editorial Section Header above Grid */}
        <div className="flex items-baseline justify-between gap-4 mb-5">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-studio-text">
            {selectedBrand ? `${selectedBrand.name} hardware. ` : 'Featured directory. '}
            <span className="text-studio-muted font-semibold">
              {filterOnly3D ? 'Verified 3D teardowns ready for inspection.' : 'Select any device to inspect in 3D or open its manual.'}
            </span>
          </h2>
        </div>

        {/* Device Cards Grid */}
        {loading ? (
          <div className="flex-1 flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-3 text-studio-muted">
              <div className="w-8 h-8 border-2 border-studio-accent border-t-transparent rounded-full animate-spin" />
              <span className="text-sm font-mono">Retrieving verified hardware records...</span>
            </div>
          </div>
        ) : devices.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center py-16 bg-white border border-dashed border-studio-border rounded-3xl shadow-xs">
            <Cpu className="w-12 h-12 text-studio-muted mb-3" />
            <h3 className="text-base font-semibold text-studio-text">No devices match your criteria</h3>
            <p className="text-xs text-studio-muted mt-1 max-w-sm text-center">
              Try adjusting your search query, selecting another category, or clearing the manufacturer filter.
            </p>
            <button
              onClick={() => { setSearchQuery(''); setSelectedCategory('all'); handleBrandSelect('all'); setFilterOnly3D(false); }}
              className="mt-4 h-9 px-5 bg-studio-surface border border-studio-border hover:border-studio-accent text-xs font-semibold rounded-full text-studio-text transition-colors cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-12">
            {devices.map((device) => (
              <ElasticFrame key={device.id} className="group h-full z-0 hover:z-20">
                <div className="elastic-card h-full bg-white border border-studio-border/80 rounded-[22px] overflow-hidden transition-[background-color,box-shadow,border-color] duration-300 shadow-[0_2px_12px_rgba(0,0,0,0.04)] hover:shadow-[0_14px_30px_rgba(0,0,0,0.08)] hover:border-studio-border flex flex-col">
                  {/* Editorial Top Header Block (Apple Store contentStoreCard layout) */}
                  <div className="px-5 pt-5 pb-3">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-wider text-studio-muted mb-1">
                      <span className="truncate">{device.manufacturer_name} · {device.release_year}</span>
                      <span className="shrink-0 text-[10px] font-semibold text-studio-muted">{device.category_name}</span>
                    </div>
                    <h3 className="text-[17px] font-bold text-studio-text tracking-tight leading-snug group-hover:text-studio-accent transition-colors line-clamp-1">
                      {device.model_name}
                    </h3>
                    <div className="flex items-center justify-between gap-2 mt-1.5 min-h-[24px]">
                      <span className="text-xs text-studio-muted whitespace-nowrap">
                        {device.repairability_score > 0
                          ? `Repair ${device.repairability_score}/10`
                          : device.model_number
                          ? device.model_number
                          : 'Verified entry'}
                      </span>
                      <span className="shrink-0 whitespace-nowrap [&_span]:whitespace-nowrap">
                        <AssetStatusBadge status={device.asset_status_3d} />
                      </span>
                    </div>
                  </div>

                  {/* Clean Uncluttered Product Stage */}
                  <div className="relative mx-4 mb-3 rounded-2xl aspect-[16/10] bg-studio-surface/55 overflow-hidden group/img border border-studio-border/50">
                    {getCardPhotoState(device) === 'VERIFIED' || getCardPhotoState(device) === 'CONCEPT' ? (
                      <img
                        src={device.hero_image}
                        alt={getCardPhotoState(device) === 'CONCEPT' ? `${device.model_name} 2D concept render` : device.model_name}
                        className={`w-full h-full group-hover:scale-105 transition-transform duration-500 ${getCardPhotoState(device) === 'CONCEPT' ? 'object-cover' : 'object-contain p-4'}`}
                        loading="lazy"
                      />
                    ) : (
                      <DevicePhotoAvailability
                        deviceName={device.model_name}
                        state={getCardPhotoState(device)}
                        has3D={Boolean(device.has_internal_teardown_3d)}
                        className="h-full w-full"
                        showBadge={false}
                      />
                    )}

                    {getCardPhotoState(device) === 'CONCEPT' && (
                      <span className="absolute bottom-2.5 right-2.5 z-10 px-2 py-0.5 rounded-full bg-studio-dark/80 border border-white/20 text-[9px] font-mono font-bold tracking-wider text-white/85 backdrop-blur-xs pointer-events-none">
                        2D CONCEPT
                      </span>
                    )}

                    {/* Preserved Hover 3D Video Tour & Photo Diagnose Overlay Quick-Launch */}
                    <div className="absolute inset-0 bg-studio-dark/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center gap-2 backdrop-blur-[2px] p-3">
                      {device.has_internal_teardown_3d ? (
                        <button
                          onClick={() => onSelectDeviceFor3D(device.id, device.id)}
                          className="w-full max-w-[200px] h-9 px-3.5 rounded-full bg-studio-accent hover:bg-studio-accentHover text-white text-xs font-bold flex items-center justify-center gap-2 shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-all duration-200 border border-white/15 cursor-pointer"
                        >
                          <Layers className="w-3.5 h-3.5" />
                          <span>Open 3D Model</span>
                        </button>
                      ) : (
                        <>
                          <button
                            onClick={() => onOpenRepairHub(device.id)}
                            className="w-full max-w-[200px] h-9 px-3.5 rounded-full bg-studio-accent hover:bg-studio-accentHover text-white text-xs font-bold flex items-center justify-center gap-2 shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-all duration-200 border border-white/15 cursor-pointer"
                          >
                            <Wrench className="w-3.5 h-3.5" />
                            <span>Open Hardware Record</span>
                          </button>
                          {device.category === 'smartphones' && (
                            <button
                              onClick={() => onSelectDeviceFor3D(device.id, device.id)}
                              className="w-full max-w-[200px] h-9 px-3.5 rounded-full bg-white hover:bg-studio-surface text-studio-text text-xs font-bold flex items-center justify-center gap-2 shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-all border border-studio-border cursor-pointer"
                            >
                              <Layers className="w-3.5 h-3.5 text-studio-accent" />
                              <span>{isReferenceProfile(device.id) ? 'Open 3D Lab' : 'Open 3D Lab (approx.)'}</span>
                            </button>
                          )}
                        </>
                      )}

                      <button
                        onClick={() => onOpenAIDiagnosis(device.id)}
                        className="w-full max-w-[200px] h-9 px-3.5 rounded-full bg-white hover:bg-studio-surface text-studio-text text-xs font-bold flex items-center justify-center gap-2 shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-all border border-studio-border cursor-pointer"
                      >
                        <Camera className="w-3.5 h-3.5 text-studio-accent" />
                        <span>Photo Hardware Diagnostic</span>
                      </button>
                    </div>
                  </div>

                  {/* Clean Pill Action Footer */}
                  <div className="px-4 pb-4 pt-1 mt-auto flex items-center gap-1.5">
                    {device.has_internal_teardown_3d ? (
                      <>
                        <button
                          onClick={() => onSelectDeviceFor3D(device.id, device.id)}
                          title="Open the device in the 3D Teardown Studio"
                          className="flex-1 min-w-0 h-9 px-3 rounded-full bg-studio-accent hover:bg-studio-accentHover text-[11px] font-semibold text-white shadow-xs transition-all duration-200 flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer active:scale-[0.98]"
                        >
                          <Box className="w-3.5 h-3.5 shrink-0" />
                          <span>3D Model</span>
                        </button>

                        <button
                          onClick={() => onOpenRepairHub(device.id)}
                          title="Open Engineering Repair Hub"
                          className="h-9 px-3 rounded-full bg-studio-surface hover:bg-studio-surfaceSecondary text-[11px] font-semibold text-studio-text transition-all duration-200 flex items-center justify-center gap-1.5 whitespace-nowrap border border-studio-border hover:border-studio-muted cursor-pointer active:scale-[0.98]"
                        >
                          <Wrench className="w-3.5 h-3.5 text-studio-muted shrink-0" />
                          <span>Hub</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => onOpenRepairHub(device.id)}
                          title="Open the hardware record"
                          className="flex-1 min-w-0 h-9 px-3 rounded-full bg-studio-accent hover:bg-studio-accentHover text-[11px] font-semibold text-white shadow-xs transition-all duration-200 flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer active:scale-[0.98]"
                        >
                          <Wrench className="w-3.5 h-3.5 shrink-0" />
                          <span>Open Record</span>
                        </button>
                        {device.category === 'smartphones' && (
                          <button
                            onClick={() => onSelectDeviceFor3D(device.id, device.id)}
                            title="Open this phone in the 3D Hardware Lab"
                            className="h-9 px-3 rounded-full bg-studio-surface hover:bg-studio-accent border border-studio-border hover:border-transparent text-studio-text hover:text-white text-[11px] font-semibold transition-all duration-200 shadow-xs flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer active:scale-[0.98]"
                          >
                            <Layers className="w-3.5 h-3.5 shrink-0" />
                            <span>{isReferenceProfile(device.id) ? '3D' : '3D approx.'}</span>
                          </button>
                        )}
                      </>
                    )}

                    <button
                      onClick={() => onOpenAIDiagnosis(device.id)}
                      title="Upload Hardware Failure Photo for AI Problem Detection & 3D Isolation"
                      className="h-9 px-3 rounded-full bg-studio-surface hover:bg-studio-accent border border-studio-border hover:border-transparent text-studio-text hover:text-white transition-all duration-200 shadow-xs flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap cursor-pointer active:scale-[0.98]"
                    >
                      <Camera className="w-3.5 h-3.5 shrink-0" />
                      <span className="hidden 2xl:inline text-[11px] font-semibold">Photo AI</span>
                    </button>
                  </div>
                </div>
              </ElasticFrame>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
