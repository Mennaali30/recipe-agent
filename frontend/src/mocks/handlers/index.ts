import { http, HttpResponse } from 'msw'
import type { HealthOut } from '@/types/api'
import { resetChatStores } from '../data/history'
import { api } from '../utils'
import { authHandlers } from './auth'
import { chatHandlers } from './chat'
import { pantryHandlers, pantryWriteHandlers, resetPantries } from './pantry'
import { profileHandlers, resetProfiles } from './profile'
import { recipeHandlers } from './recipes'
import { mealPlanHandlers } from './mealPlans'
import { businessHandlers } from './business'

const health = http.get(api('/health'), () =>
  HttpResponse.json<HealthOut>({ status: 'ok', api_version: '1' }),
)

/** Every mocked endpoint. Each feature adds its file here. */
export const handlers = [
  health,
  ...authHandlers,
  ...pantryHandlers,
  ...pantryWriteHandlers,
  ...profileHandlers,
  ...chatHandlers,
  ...recipeHandlers,
  ...mealPlanHandlers,
  ...businessHandlers,
]

/** tests: forget every per-user mock store */
export function resetMockStores() {
  resetPantries()
  resetProfiles()
  resetChatStores()
}
