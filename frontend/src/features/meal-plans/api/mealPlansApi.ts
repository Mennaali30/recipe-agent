import { apiRequest } from '@/lib/api'
import type { MealPlanIn, MealPlanOut, ReplanIn } from '@/types/api'

/**
 * Meal plans (backend: api/features.py). The plan is stateless on the server: the client keeps it
 * and sends it back to change some meals. Saved allergies are always applied by the server.
 */
export const mealPlansApi = {
  create: (body: MealPlanIn) =>
    apiRequest<MealPlanOut>('/meal-plans', { method: 'POST', body: { lang: 'ar', ...body } }),
  replan: (body: ReplanIn) =>
    apiRequest<MealPlanOut>('/meal-plans/replan', {
      method: 'POST',
      body: { lang: 'ar', ...body },
    }),
}
