import { apiRequest } from '@/lib/api'
import type { BreakEven, BreakEvenIn, BusinessPlan, BusinessPlanIn } from '@/types/api'

/**
 * Business Mode (backend: api/features.py). A menu is priced as one cooking run. Saved allergies
 * are NOT applied here (it is food sold to customers). Unknown prices stay unknown: when the cost
 * is incomplete the server returns profit, margin and break-even as null instead of guessing.
 */
export const businessApi = {
  plan: (body: BusinessPlanIn) =>
    apiRequest<BusinessPlan>('/business/plan', { method: 'POST', body }),
  breakEven: (body: BreakEvenIn) =>
    apiRequest<BreakEven>('/business/break-even', { method: 'POST', body }),
}
