import type { CentralApi } from './types'
import { httpApi } from './http'
import { mockApi } from './mock'

const mode = import.meta.env.VITE_API_MODE ?? 'live'

export const api: CentralApi = mode === 'mock' ? mockApi : httpApi

export * from './types'
