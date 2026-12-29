import { ActiveAppView } from '../components/dashboard/DashboardHeader';

export interface AppRouteState {
  view: ActiveAppView;
  deviceId?: string;
  componentId?: string | null;
  guideId?: string | null;
  manufacturerId?: string | null;
  searchQuery?: string;
  isAdminOpen?: boolean;
  isUserRepairsOpen?: boolean;
  isAIDiagnosisOpen?: boolean;
  isHelpOpen?: boolean;
}

/**
 * Parses current window location (pathname + search) into structured AppRouteState.
 */
export function parseRoute(pathname: string = window.location.pathname, search: string = window.location.search): AppRouteState {
  const urlParams = new URLSearchParams(search);
  const cleanPath = pathname.replace(/\/+$/, '') || '/';

  // 1. Check for specific modal flags in query params
  const isAdminOpen = urlParams.get('admin') === 'true' || cleanPath === '/admin';
  const isUserRepairsOpen = urlParams.get('workbench') === 'true' || cleanPath === '/workbench';
  const isAIDiagnosisOpen = urlParams.get('ai') === 'true';
  const isHelpOpen = urlParams.get('help') === 'true';
  const q = urlParams.get('q') || '';

  if (cleanPath === '/admin') {
    return {
      view: 'admin',
      isAdminOpen,
      isUserRepairsOpen,
      isAIDiagnosisOpen,
      isHelpOpen,
    };
  }

  // 2. Route matching patterns
  // /devices/:deviceId/components/:componentId
  const compMatch = cleanPath.match(/^\/devices\/([^/]+)\/components\/([^/]+)$/);
  if (compMatch) {
    return {
      view: '3d-studio',
      deviceId: compMatch[1],
      componentId: compMatch[2],
      isAdminOpen,
      isUserRepairsOpen,
      isAIDiagnosisOpen,
      isHelpOpen
    };
  }

  // /devices/:deviceId/repair/:guideId
  const repairMatch = cleanPath.match(/^\/devices\/([^/]+)\/repair\/([^/]+)$/);
  if (repairMatch) {
    return {
      view: 'repair-hub',
      deviceId: repairMatch[1],
      guideId: repairMatch[2],
      isAdminOpen,
      isUserRepairsOpen,
      isAIDiagnosisOpen,
      isHelpOpen
    };
  }

  // /devices/:deviceId/3d
  const studioMatch = cleanPath.match(/^\/devices\/([^/]+)\/3d$/);
  if (studioMatch) {
    return {
      view: '3d-studio',
      deviceId: studioMatch[1],
      isAdminOpen,
      isUserRepairsOpen,
      isAIDiagnosisOpen,
      isHelpOpen
    };
  }

  // /devices/:deviceId/diagnose
  const diagDevMatch = cleanPath.match(/^\/devices\/([^/]+)\/diagnose$/);
  if (diagDevMatch) {
    return {
      view: 'diagnostics',
      deviceId: diagDevMatch[1],
      isAdminOpen,
      isUserRepairsOpen,
      isAIDiagnosisOpen,
      isHelpOpen
    };
  }

  // /devices/:deviceId
  const devMatch = cleanPath.match(/^\/devices\/([^/]+)$/);
  if (devMatch) {
    return {
      view: 'repair-hub',
      deviceId: devMatch[1],
      isAdminOpen,
      isUserRepairsOpen,
      isAIDiagnosisOpen,
      isHelpOpen
    };
  }

  // /brands/:manufacturerId
  const brandMatch = cleanPath.match(/^\/brands\/([^/]+)$/);
  if (brandMatch) {
    return {
      view: 'device-catalog',
      manufacturerId: brandMatch[1],
      isAdminOpen,
      isUserRepairsOpen,
      isAIDiagnosisOpen,
      isHelpOpen
    };
  }

  // /devices or /catalog
  if (cleanPath === '/devices' || cleanPath === '/catalog') {
    return {
      view: 'device-catalog',
      searchQuery: q,
      isAdminOpen,
      isUserRepairsOpen,
      isAIDiagnosisOpen,
      isHelpOpen
    };
  }

  // /search
  if (cleanPath === '/search') {
    return {
      view: 'device-catalog',
      searchQuery: q,
      isAdminOpen,
      isUserRepairsOpen,
      isAIDiagnosisOpen,
      isHelpOpen
    };
  }

  // /ai or /ai-assistant
  if (cleanPath === '/ai' || cleanPath === '/ai-assistant') {
    return {
      view: 'ai-assistant',
      deviceId: urlParams.get('device') || undefined,
      isAdminOpen,
      isUserRepairsOpen,
      isAIDiagnosisOpen,
      isHelpOpen
    };
  }

  // /diagnosis
  if (cleanPath === '/diagnosis') {
    return {
      view: 'diagnosis',
      deviceId: urlParams.get('device') || undefined,
      isAdminOpen,
      isUserRepairsOpen,
      isAIDiagnosisOpen,
      isHelpOpen
    };
  }

  // /diagnostics
  if (cleanPath === '/diagnostics') {
    return {
      view: 'diagnostics',
      deviceId: urlParams.get('device') || undefined,
      isAdminOpen,
      isUserRepairsOpen,
      isAIDiagnosisOpen,
      isHelpOpen
    };
  }

  // /login or /signin
  if (cleanPath === '/login' || cleanPath === '/signin') {
    return {
      view: 'login',
      deviceId: urlParams.get('device') || undefined,
      isAdminOpen,
      isUserRepairsOpen,
      isAIDiagnosisOpen,
      isHelpOpen
    };
  }

  // /dashboard or /workbench
  if (cleanPath === '/dashboard' || cleanPath === '/workbench') {
    return {
      view: 'dashboard',
      deviceId: urlParams.get('device') || undefined,
      isAdminOpen,
      isUserRepairsOpen,
      isAIDiagnosisOpen,
      isHelpOpen
    };
  }

  // /parts, /tools, or /parts-tools
  if (cleanPath === '/parts' || cleanPath === '/tools' || cleanPath === '/parts-tools') {
    return {
      view: 'parts-tools',
      deviceId: urlParams.get('device') || undefined,
      searchQuery: q,
      isAdminOpen,
      isUserRepairsOpen,
      isAIDiagnosisOpen,
      isHelpOpen
    };
  }

  // Root landing page: /
  if (cleanPath === '/' || cleanPath === '') {
    return {
      view: 'landing',
      deviceId: 'samsung-galaxy-m31s',
      searchQuery: q,
      isAdminOpen,
      isUserRepairsOpen,
      isAIDiagnosisOpen,
      isHelpOpen
    };
  }

  // Query parameter fallbacks (legacy ?view=...&device=...)
  const queryView = urlParams.get('view') as ActiveAppView | null;
  const queryDevice = urlParams.get('device') || undefined;
  const queryComponent = urlParams.get('component') || null;
  const queryGuide = urlParams.get('guide') || null;

  return {
    view: queryView || 'landing',
    deviceId: queryDevice || 'samsung-galaxy-m31s',
    componentId: queryComponent,
    guideId: queryGuide,
    searchQuery: q,
    isAdminOpen,
    isUserRepairsOpen,
    isAIDiagnosisOpen,
    isHelpOpen
  };
}

/**
 * Builds standard clean URL path and query parameters for browser history.
 */
export function buildRouteUrl(state: {
  view: ActiveAppView;
  deviceId?: string;
  componentId?: string | null;
  guideId?: string | null;
  manufacturerId?: string | null;
  searchQuery?: string;
}): string {
  const devId = state.deviceId || 'samsung-galaxy-m31s';

  switch (state.view) {
    case 'ai-assistant':
      return '/ai-assistant';

    case 'diagnosis':
      return '/diagnosis';

    case 'landing':
      return '/';

    case 'dashboard':
      return '/dashboard';

    case 'login':
      return '/login';

    case 'admin':
      return '/admin';

    case 'parts-tools':
      return '/parts-tools';

    case '3d-studio':
      if (state.componentId) {
        return `/devices/${devId}/components/${state.componentId}`;
      }
      return `/devices/${devId}/3d`;

    case 'repair-hub':
      if (state.guideId) {
        return `/devices/${devId}/repair/${state.guideId}`;
      }
      return `/devices/${devId}`;

    case 'device-catalog':
      if (state.manufacturerId) {
        return `/brands/${state.manufacturerId}`;
      }
      if (state.searchQuery && state.searchQuery.trim().length > 0) {
        return `/search?q=${encodeURIComponent(state.searchQuery.trim())}`;
      }
      return '/devices';

    case 'diagnostics':
      if (devId) {
        return `/devices/${devId}/diagnose`;
      }
      return '/diagnostics';

    default:
      return '/';
  }
}
