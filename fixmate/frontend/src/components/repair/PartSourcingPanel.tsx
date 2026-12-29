import React, { useMemo, useState } from 'react';
import {
  ShoppingCart,
  ExternalLink,
  Wrench,
  AlertTriangle,
  Tag,
  ListChecks,
  DollarSign,
  Search,
  Globe,
  Printer,
  ShieldCheck,
  Home
} from 'lucide-react';

interface Props {
  deviceName: string;
  brand?: string;
  modelCode?: string;
  componentName?: string;
  partNumber?: string;
  estimatedCostUsd?: number | null;
  tools?: string[];
  fastenerBits?: string[];
  className?: string;
}

const encode = (value: string) => encodeURIComponent(value);

const RETAILERS_GLOBAL = [
  {
    id: 'mobilesentrix',
    name: 'MobileSentrix',
    hint: 'Wholesale OEM pulls & micro-soldering ICs',
    url: (query: string) => `https://www.mobilesentrix.com/catalogsearch/result/?q=${encode(query)}`
  },
  {
    id: 'injuredgadgets',
    name: 'Injured Gadgets',
    hint: 'Grade-A replacement screens, batteries & flexes',
    url: (query: string) => `https://www.injuredgadgets.com/catalogsearch/result/?q=${encode(query)}`
  },
  {
    id: 'diyfixtool',
    name: 'DIYFIXTOOL',
    hint: 'Precision stencils, preheaters & programmer tools',
    url: (query: string) => `https://www.diyfixtool.com/search?q=${encode(query)}`
  },
  {
    id: 'ifixit',
    name: 'iFixit Store',
    hint: 'OEM-grade parts, guides & driver toolkits',
    url: (query: string) => `https://www.ifixit.com/Search?query=${encode(query)}`
  },
  {
    id: 'ebay',
    name: 'eBay',
    hint: 'Donor logic boards & rare OEM assemblies',
    url: (query: string) => `https://www.ebay.com/sch/i.html?_nkw=${encode(query)}`
  },
];

const RETAILERS_INDIA = [
  {
    id: 'amazon-in',
    name: 'Amazon.in',
    hint: 'Verified sellers, driver bits & fast shipping',
    url: (query: string) => `https://www.amazon.in/s?k=${encode(query)}`
  },
  {
    id: 'flipkart',
    name: 'Flipkart',
    hint: 'Batteries, charging flexes & toolkits',
    url: (query: string) => `https://www.flipkart.com/search?q=${encode(query)}`
  },
  {
    id: 'diyfixtool-in',
    name: 'DIYFIXTOOL (Int’l Bench)',
    hint: 'BGA stencils, probes & heat mats',
    url: (query: string) => `https://www.diyfixtool.com/search?q=${encode(query)}`
  },
  {
    id: 'cashify',
    name: 'Cashify / Ongofix Doorstep',
    hint: 'Technician doorstep service escalation for fragile/BGA repairs',
    url: (query: string) => `https://www.cashify.in/repair?q=${encode(query)}`
  },
];

function getOemPortalUrl(brand?: string, deviceName?: string): { label: string; url: string } {
  const b = (brand || '').toLowerCase();
  if (b.includes('apple')) return { label: 'Apple Self Service Repair Store', url: 'https://selfservicerepair.com/' };
  if (b.includes('samsung')) return { label: 'Samsung Self-Repair Portal', url: 'https://samsungparts.com/' };
  if (b.includes('google')) return { label: 'Google Pixel Genuine Parts (iFixit)', url: 'https://www.ifixit.com/Parts/Google_Phone' };
  if (b.includes('framework')) return { label: 'Framework Open Marketplace', url: 'https://frame.work/marketplace' };
  if (b.includes('realme')) return { label: 'Official Realme Support & Spares', url: 'https://www.realme.com/in/support' };
  return {
    label: `${brand || 'OEM'} Service Portal Search`,
    url: `https://www.google.com/search?q=${encode(`${brand || ''} ${deviceName || ''} official service manual spare parts`)}`
  };
}

const unique = (values: string[]) => Array.from(new Set(values.filter(Boolean)));

/**
 * Sourcing console used when a repair is started. Builds live marketplace
 * search links for the exact part and lists the tools / fastener bits needed
 * for the procedure. No prices are scraped - the estimate comes from FixMate's
 * verified cost data and every external link opens the retailer's own search.
 */
export const PartSourcingPanel: React.FC<Props> = ({
  deviceName,
  brand,
  modelCode,
  componentName,
  partNumber,
  estimatedCostUsd,
  tools = [],
  fastenerBits = [],
  className = ''
}) => {
  const [region, setRegion] = useState<'global' | 'india'>('global');
  const partQuery = useMemo(
    () =>
      unique([brand || '', deviceName, componentName || 'replacement part', partNumber || '', 'replacement']).join(' '),
    [brand, deviceName, componentName, partNumber]
  );

  const toolList = useMemo(() => unique(tools), [tools]);
  const bitList = useMemo(() => unique(fastenerBits), [fastenerBits]);
  const retailers = region === 'india' ? RETAILERS_INDIA : RETAILERS_GLOBAL;
  const oemPortal = useMemo(() => getOemPortalUrl(brand, deviceName), [brand, deviceName]);
  const printablesUrl = useMemo(
    () => `https://www.printables.com/search/models?q=${encode(`${brand || ''} ${deviceName} repair tray clamp jig`)}`,
    [brand, deviceName]
  );

  return (
    <div className={`rounded-2xl bg-studio-panel border border-studio-border shadow-card overflow-hidden ${className}`}>
      <div className="px-5 py-4 border-b border-studio-border bg-studio-surface/60 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-studio-accent/10 border border-studio-accent/30 text-studio-accent flex items-center justify-center shrink-0">
            <ShoppingCart className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-studio-accent font-semibold">
              Sourcing Console
            </span>
            <h3 className="text-sm font-bold text-studio-text leading-tight">
              {componentName || 'Replacement part'}
            </h3>
            <p className="text-[11px] text-studio-muted font-mono mt-0.5">
              {[brand, deviceName, modelCode].filter(Boolean).join(' · ')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {partNumber && (
            <span className="text-[10px] font-mono px-2 py-1 rounded bg-studio-card border border-studio-border text-studio-muted flex items-center gap-1">
              <Tag className="w-3 h-3" />
              {partNumber}
            </span>
          )}
          {typeof estimatedCostUsd === 'number' && estimatedCostUsd > 0 && (
            <span className="text-[11px] font-mono font-bold px-2 py-1 rounded bg-studio-success/10 border border-studio-success/30 text-studio-success flex items-center gap-1">
              <DollarSign className="w-3 h-3" />
              ~${estimatedCostUsd.toFixed(0)} part estimate
            </span>
          )}
        </div>
      </div>

      <div className="p-5 grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Purchase links */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-studio-muted font-semibold">
              <Search className="w-3 h-3" />
              <span>Pro Suppliers &amp; OEM Portals</span>
            </div>
            <div className="inline-flex rounded-lg border border-studio-border bg-white p-0.5 text-[10px] font-semibold">
              <button
                type="button"
                onClick={() => setRegion('global')}
                className={`px-2 py-0.5 rounded flex items-center gap-1 cursor-pointer ${region === 'global' ? 'bg-studio-accent text-white' : 'text-studio-muted'}`}
              >
                <Globe className="w-3 h-3" /> Global
              </button>
              <button
                type="button"
                onClick={() => setRegion('india')}
                className={`px-2 py-0.5 rounded cursor-pointer ${region === 'india' ? 'bg-studio-accent text-white' : 'text-studio-muted'}`}
              >
                India
              </button>
            </div>
          </div>

          <a
            href={oemPortal.url}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-emerald-50/80 border border-emerald-200 hover:border-emerald-400 transition-colors"
          >
            <div className="min-w-0 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
              <div>
                <span className="text-xs font-bold text-emerald-950 block">{oemPortal.label}</span>
                <span className="text-[10px] text-emerald-700 block">Official self-service manual &amp; genuine OEM serial parts</span>
              </div>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
          </a>

          <div className="space-y-1.5">
            {retailers.map((retailer) => (
              <a
                key={retailer.id}
                href={retailer.url(partQuery)}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-studio-card border border-studio-border hover:border-studio-accent/50 hover:bg-studio-surface transition-colors"
              >
                <div className="min-w-0">
                  <span className="text-xs font-bold text-studio-text block">{retailer.name}</span>
                  <span className="text-[10px] text-studio-muted block truncate">{retailer.hint}</span>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-studio-muted group-hover:text-studio-accent shrink-0" />
              </a>
            ))}
          </div>

          <a
            href={printablesUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-sky-50/80 border border-sky-200 hover:border-sky-400 transition-colors"
          >
            <div className="min-w-0 flex items-center gap-2">
              <Printer className="w-4 h-4 text-sky-700 shrink-0" />
              <div>
                <span className="text-xs font-bold text-sky-950 block">3D-Printable Repair Jigs &amp; Screw Trays (.STL)</span>
                <span className="text-[10px] text-sky-700 block">Printables search for {deviceName} clamps &amp; organizers</span>
              </div>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-sky-700 shrink-0" />
          </a>

          <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-amber-50/70 border border-amber-200 text-[10px] text-amber-900">
            <span className="flex items-center gap-1.5 font-medium">
              <Home className="w-3.5 h-3.5 text-amber-700 shrink-0" />
              Prefer certified technician / BGA bench escalation? Check Doorstep Channel in Dashboard Work Orders.
            </span>
          </div>

          <div className="flex items-start gap-2 px-2 pt-1 text-[10px] leading-relaxed text-studio-muted">
            <AlertTriangle className="w-3.5 h-3.5 text-studio-warning shrink-0 mt-0.5" />
            <span>
              Links open each marketplace's search results. Verify model number, connector layout and seller
              rating before buying — part photos may not match the exact revision.
            </span>
          </div>
        </section>

        {/* Tools + bits */}
        <section className="space-y-4">
          <div>
            <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-studio-muted font-semibold mb-2">
              <ListChecks className="w-3 h-3" />
              <span>Tools required ({toolList.length})</span>
            </div>

            {toolList.length === 0 ? (
              <p className="text-[11px] text-studio-muted px-1">No tools recorded for this procedure.</p>
            ) : (
              <ul className="space-y-1.5">
                {toolList.map((tool) => (
                  <li
                    key={tool}
                    className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-studio-card border border-studio-border"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Wrench className="w-3.5 h-3.5 text-studio-accent shrink-0" />
                      <span className="text-[11px] font-medium text-studio-text truncate">{tool}</span>
                    </span>
                    <span className="flex items-center gap-2 shrink-0">
                      <a
                        href={`https://www.amazon.com/s?k=${encode(tool)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[10px] font-mono text-studio-accent hover:underline"
                      >
                        Amazon
                      </a>
                      <a
                        href={`https://www.ifixit.com/Search?query=${encode(tool)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[10px] font-mono text-studio-accent hover:underline"
                      >
                        iFixit
                      </a>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {bitList.length > 0 && (
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-studio-muted font-semibold mb-2">
                Fastener bits used
              </div>
              <div className="flex flex-wrap gap-1.5">
                {bitList.map((bit) => (
                  <a
                    key={bit}
                    href={`https://www.amazon.com/s?k=${encode(`${bit} precision screwdriver bit`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[10px] font-mono px-2 py-1 rounded bg-studio-surface border border-studio-border text-studio-text hover:border-studio-accent/50 hover:text-studio-accent transition-colors flex items-center gap-1"
                  >
                    <Wrench className="w-3 h-3" />
                    {bit}
                  </a>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
