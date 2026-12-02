import { http, HttpResponse } from 'msw'
import type { HealthOut } from '@/types/api'
import { api } from '../utils'
import { authHandlers } from './auth'
import { pantryHandlers, resetPantries } from './pantry'
import { profileHandlers, resetProfiles } from './profile'

const health = http.get(api('/health'), () =>
  HttpResponse.json<HealthOut>({ status: 'ok', api_version: '1' }),
)

/** Every mocked endpoint. Each feature adds its file here. */
export const handlers = [health, ...authHandlers, ...pantryHandlers, ...profileHandlers]

/** tests: forget every per-user mock store */
export function resetMockStores() {
  resetPantries()
  resetProfiles()
}
