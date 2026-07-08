export type CruiseDataMode = 'demo' | 'backend'

export const CRUISE_DATA_MODE_STORAGE_KEY = 'cruise-data-mode'
export const CRUISE_DEMO_MODE: CruiseDataMode = 'demo'
export const CRUISE_BACKEND_MODE: CruiseDataMode = 'backend'

export const normalizeCruiseDataMode = (
  mode: unknown,
  fallback: CruiseDataMode = CRUISE_DEMO_MODE
): CruiseDataMode => {
  if (mode === CRUISE_BACKEND_MODE || mode === false) return CRUISE_BACKEND_MODE
  if (mode === CRUISE_DEMO_MODE || mode === true) return CRUISE_DEMO_MODE
  return fallback
}

export const CRUISE_DATA_MODE_CONFIG = {
  defaultMode: normalizeCruiseDataMode(import.meta.env.VITE_CRUISE_DATA_MODE),
  allowRuntimeSwitch: import.meta.env.VITE_CRUISE_MODE_SWITCH_ENABLED !== 'false'
}

const readStorage = (key: string) => {
  try {
    if (typeof localStorage === 'undefined') return undefined
    return localStorage.getItem(key)
  } catch (error) {
    return undefined
  }
}

const writeStorage = (key: string, value: string) => {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, value)
  } catch (error) {}
}

export const getCruiseDataMode = (): CruiseDataMode => {
  if (!CRUISE_DATA_MODE_CONFIG.allowRuntimeSwitch) return CRUISE_DATA_MODE_CONFIG.defaultMode
  return normalizeCruiseDataMode(
    readStorage(CRUISE_DATA_MODE_STORAGE_KEY),
    CRUISE_DATA_MODE_CONFIG.defaultMode
  )
}

export const setCruiseDataMode = (mode: CruiseDataMode | boolean) => {
  const nextMode = normalizeCruiseDataMode(mode, CRUISE_DATA_MODE_CONFIG.defaultMode)
  if (!CRUISE_DATA_MODE_CONFIG.allowRuntimeSwitch) return CRUISE_DATA_MODE_CONFIG.defaultMode
  writeStorage(CRUISE_DATA_MODE_STORAGE_KEY, nextMode)
  return nextMode
}

export const isCruiseDemoMode = () => getCruiseDataMode() === CRUISE_DEMO_MODE
export const isCruiseModeSwitchEnabled = () => CRUISE_DATA_MODE_CONFIG.allowRuntimeSwitch