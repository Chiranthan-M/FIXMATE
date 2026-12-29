import { BATCH1_DEVICES } from './devices/phones/batch1-asus-apple.js';
import { BATCH2_DEVICES } from './devices/phones/batch2-google-huawei-honor.js';
import { BATCH3_DEVICES } from './devices/phones/batch3-samsung-sony-motorola-nokia.js';
import { BATCH4_DEVICES } from './devices/phones/batch4-oneplus-oppo-nothing-vivo-xiaomi.js';
import { BATCH5_DEVICES } from './devices/phones/batch5-poco-realme-redmi-iqoo.js';
import { BATCH6_DEVICES } from './devices/phones/batch6-specialty-and-regional.js';
import { CATEGORY_DEVICES } from './devices/categories/all-categories.js';

export const DEVICE_LIST = [
  ...BATCH1_DEVICES,
  ...BATCH2_DEVICES,
  ...BATCH3_DEVICES,
  ...BATCH4_DEVICES,
  ...BATCH5_DEVICES,
  ...BATCH6_DEVICES,
  ...CATEGORY_DEVICES,
];

export const DEVICES_BY_ID = Object.fromEntries(DEVICE_LIST.map((d) => [d.id, d]));

export const DEVICES_BY_BRAND = new Map();
for (const d of DEVICE_LIST) {
  const brand = d.maker || 'Other';
  if (!DEVICES_BY_BRAND.has(brand)) DEVICES_BY_BRAND.set(brand, []);
  DEVICES_BY_BRAND.get(brand).push(d);
}

export const BRANDS = [...DEVICES_BY_BRAND.entries()]
  .map(([name, items]) => ({
    name,
    count: items.length,
    categories: [...new Set(items.map((d) => d.category))],
  }))
  .sort((a, b) => {
    const aMulti = a.count > 1 ? 1 : 0;
    const bMulti = b.count > 1 ? 1 : 0;
    if (aMulti !== bMulti) return bMulti - aMulti;
    if (b.count !== a.count) return b.count - a.count;
    return a.name.localeCompare(b.name);
  });

export function getDevicesByBrand(brand) {
  return DEVICES_BY_BRAND.get(brand) || [];
}

export const CATEGORIES = [
  'All',
  'Smartphones',
  'Tablets',
  'Wearables',
  'Laptops',
  'Gaming',
  'Audio',
  'Cameras',
  'Drones',
  'XR',
  'Desktops',
  'Smart home',
  'Appliances',
  '3D printing',
];

export function getDevice(id) {
  return DEVICES_BY_ID[id] || DEVICES_BY_ID['asus-rog-phone-8-pro'] || DEVICE_LIST[0];
}
