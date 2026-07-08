export const DATA_MODE_DEMO = 'demo';
export const DATA_MODE_BACKEND = 'backend';
export const CRUISE_DATA_MODE_STORAGE_KEY = 'cruise-data-mode';

export const normalizeCruiseDataMode = (mode, fallback = DATA_MODE_DEMO) => {
  if (mode === DATA_MODE_BACKEND || mode === false) return DATA_MODE_BACKEND;
  if (mode === DATA_MODE_DEMO || mode === true) return DATA_MODE_DEMO;
  return fallback;
};

export const CRUISE_DATA_MODE_CONFIG = {
  defaultMode: normalizeCruiseDataMode(import.meta.env.SHOPRO_CRUISE_DATA_MODE),
  allowRuntimeSwitch: import.meta.env.SHOPRO_CRUISE_MODE_SWITCH_ENABLED !== 'false',
};