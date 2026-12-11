"use client";

import { addDoc, collection, serverTimestamp } from "firebase/firestore";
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

/**
 * بيسجّل الطلب في Firestore عشان يظهر في لوحة التحكم لحظة ما العميل يبعته.
 * لو الشبكة وقعت، الطلب بيتبعت واتساب عادي — مش بنوقف العميل.
 */
export async function recordOrder(order: NewOrder): Promise<string | null> {
  try {
    const ref = await addDoc(collection(db, "orders"), {
      ...order,
      status: "new",
      createdAt: serverTimestamp(),
      clientCreatedAt: new Date().toISOString(),
    });
    return ref.id;
  } catch (err) {
    console.warn("تعذر تسجيل الطلب في Firestore", err);
    return null;
  }
}
