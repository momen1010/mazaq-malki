"use client";

import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "./firebase";

export interface NewOrderItem { id: string; label: string; qty: number; unit: number }

export interface NewOrder {
  number: string;
  name: string;
  mobile: string;
  fulfill: string;
  address: string;
  time: string;
  pay: string;
  items: NewOrderItem[];
  subtotal: number;
  deliveryFee: number;
  rewardUsed?: boolean;
  total: number;
}

export type SaveResult =
  | { ok: true }
  | { ok: false; error: string; uncertain: boolean };

/**
 * نفس الشروط اللي في firestore.rules، بنتحقق منها قبل الإرسال
 * عشان نعرف نطلّع رسالة واضحة للعميل بدل ما الطلب يضيع بصمت.
 */
export function validateOrder(order: NewOrder): string | null {
  if (!/^AM-[0-9]{6,8}$/.test(order.number)) return "رقم الطلب غير صحيح";
  if (order.name.trim().length < 2) return "الاسم قصير";
  if (!/^01[0125][0-9]{8}$/.test(order.mobile)) return "رقم الموبايل غير صحيح";
  if (!["delivery", "pickup"].includes(order.fulfill)) return "طريقة الاستلام غير صحيحة";
  if (order.fulfill === "delivery" && order.address.trim().length < 8) return "العنوان ناقص";
  if (!["cash", "vodafone", "instapay"].includes(order.pay)) return "طريقة الدفع غير صحيحة";
  if (order.items.length < 1 || order.items.length > 50) return "عدد الأصناف غير صحيح";
  if (order.total !== order.subtotal + order.deliveryFee) return "الإجمالي غير مطابق";
  return null;
}

/**
 * بيسجّل الطلب برقم الطلب نفسه كمعرّف للمستند، فإعادة المحاولة مش بتعمل طلب مكرر.
 * بيرجع نتيجة واضحة: نجح، ولا فشل مع سبب — والعميل بيشوف الفشل بدل ما يفتكره نجح.
 */
export async function recordOrder(order: NewOrder, attempt = 1): Promise<SaveResult> {
  const invalid = validateOrder(order);
  if (invalid) return { ok: false, error: invalid, uncertain: false };

  try {
    // مهلة واضحة: لو الشبكة علّقت، العميل مايفضلش واقف على «بنسجّل الطلب…» للأبد.
    await Promise.race([
      setDoc(doc(db, "orders", order.number), {
      ...order,
      status: "new",
      createdAt: serverTimestamp(),
      clientCreatedAt: new Date().toISOString(),
      }),
      new Promise((_, reject) => setTimeout(() => reject(Object.assign(new Error("timeout"), { code: "deadline-exceeded" })), 15000)),
    ]);
    return { ok: true };
  } catch (err) {
    const code = (err as { code?: string })?.code ?? "";
    console.warn("تعذر تسجيل الطلب في Firestore", err);
    // مفيش أي استنتاج من رفض القواعد: الرفض ممكن يكون تكرار، وممكن يكون رفض حقيقي.
    // النجاح بيتقال بس لما Firestore يأكّد الكتابة.
    if (code === "deadline-exceeded") {
      return { ok: false, uncertain: true, error: "السيرفر ماردّش في الوقت المتوقع، ومش قادرين نتأكد إن الطلب وصل" };
    }
    if (code === "permission-denied") {
      return {
        ok: false,
        uncertain: attempt > 1,
        error: attempt > 1 ? "السيرفر رفض المحاولة التانية، ومش قادرين نتأكد إن الطلب الأول وصل" : "السيرفر رفض تسجيل الطلب",
      };
    }
    return { ok: false, uncertain: false, error: "الشبكة قطعت والطلب مأوصلش للسيرفر" };
  }
}
