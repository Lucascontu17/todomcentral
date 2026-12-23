import type { CentralApi } from './types'
import { httpApi } from './http'
import { mockApi } from './mock'

/**
 * Selector de fuente de datos:
 *   Por defecto -> 'mock' (datos en memoria, sin API, auto-contenido).
 *   VITE_API_MODE=live -> consume la API (todomAPI) por HTTP.
 */
const mode = import.meta.env.VITE_API_MODE ?? 'mock'

export const isMockMode = mode !== 'live'
export const api: CentralApi = isMockMode ? mockApi : httpApi

export * from './types'
