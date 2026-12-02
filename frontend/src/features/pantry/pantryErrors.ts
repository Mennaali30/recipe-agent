import { errorMessage, isApiError } from '@/lib/api'

/**
 * Arabic messages for pantry errors. The backend's messages are English ("not enough X: have
 * 220 g, need 2200 g", "unknown unit: 'bucket'"), so they are mapped by status / content.
 */
export function pantryErrorMessage(error: unknown): string | undefined {
  if (!error) return undefined
  if (isApiError(error)) {
    if (error.status === 409) return 'الكمية اللي في مطبخك أقل من كده.'
    if (error.status === 404) return 'الصنف ده مش موجود في مطبخك.'
    if (error.status === 422 && /unit|convert/i.test(error.message))
      return 'الوحدة دي مش مناسبة للصنف ده. جرّب وحدة تانية.'
  }
  return errorMessage(error)
}
