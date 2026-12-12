/**
 * تصنيف فشل الكتابة: هل نقدر نقول للعميل بثقة إن الطلب مأوصلش، ولا إحنا مش متأكدين؟
 * النجاح مش بيتقال من هنا خالص — النجاح بس من تأكيد Firestore.
 */
export type SaveFailure = { ok: false; error: string; uncertain: boolean };

export function classifyWriteError(code: string, attempt: number): SaveFailure {
  // رفض صريح من القواعد في أول محاولة: الحالة الوحيدة اللي بنقدر نجزم فيها إن الطلب مأوصلش.
  if (code === "permission-denied") {
    return attempt > 1
      ? { ok: false, uncertain: true, error: "السيرفر رفض المحاولة التانية، ومش قادرين نتأكد إن الطلب الأول وصل" }
      : { ok: false, uncertain: false, error: "السيرفر رفض تسجيل الطلب" };
  }
  // قطع شبكة أو مهلة أو أي خطأ تاني: مش عارفين إذا كانت الكتابة وصلت، فمنقولش إنها مأوصلتش.
  return {
    ok: false,
    uncertain: true,
    error: code === "deadline-exceeded" ? "السيرفر ماردّش في الوقت المتوقع" : "الشبكة قطعت قبل ما نتأكد إن الطلب وصل",
  };
}
