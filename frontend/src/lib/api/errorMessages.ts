import { ABORTED, NETWORK_ERROR, isApiError } from './errors'

/**
 * Plain Arabic message for any error, for toasts and error states.
 * Feature code can override per code (e.g. "taken" on the register form).
 */
const MESSAGES: Record<string, string> = {
  [NETWORK_ERROR]: 'مش قادرين نوصل للسيرفر. اتأكد من النت وجرّب تاني.',
  [ABORTED]: 'الطلب اتلغى.',
  unauthorized: 'لازم تسجّل دخول الأول.',
  invalid_credentials: 'الإيميل أو الباسورد غلط.',
  forbidden: 'مش مسموحلك تشوف الحاجة دي.',
  not_found: 'الحاجة دي مش موجودة.',
  taken: 'الإيميل ده عليه حساب بالفعل.',
  conflict: 'فيه تعارض في الطلب. راجع البيانات وجرّب تاني.',
  invalid_request: 'فيه بيانات مش مظبوطة. راجعها وجرّب تاني.',
  bad_email: 'الإيميل مش مظبوط.',
  bad_password: 'الباسورد لازم يكون من 8 لـ 128 حرف.',
  locked: 'دخلت باسورد غلط كذا مرة. استنى 5 دقايق وجرّب تاني.',
  invalid_token: 'اللينك ده انتهى أو اتستخدم قبل كده.',
  email_not_verified: 'أكّد إيميلك الأول من اللينك اللي بعتناهولك.',
  rate_limited: 'الخدمة وصلت لحد الاستخدام المجاني مؤقتاً. جرّب تاني بعد شوية.',
  unavailable: 'السيرفر مشغول دلوقتي. جرّب تاني بعد دقيقة.',
  server_error: 'حصلت مشكلة عندنا. جرّب تاني بعد شوية.',
}

const FALLBACK = 'حصلت مشكلة غير متوقعة. جرّب تاني.'

export function errorMessage(error: unknown, overrides: Record<string, string> = {}): string {
  if (isApiError(error)) {
    return overrides[error.code] ?? MESSAGES[error.code] ?? FALLBACK
  }
  return FALLBACK
}
