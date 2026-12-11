"use client";

import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getFirestore, type Firestore } from "firebase/firestore";

/**
 * إعدادات Firebase للويب.
 * القيم دي عامة بطبيعتها (بتظهر في المتصفح)، وبنقراها من متغيرات البيئة لو
 * موجودة، وإلا بنرجع للقيم المكتوبة هنا.
 */
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyCr6vl7DWApztJ1rz5MYvgzOInFiOYT5L8",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "al-mazaq-al-malaki.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "al-mazaq-al-malaki",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "al-mazaq-al-malaki.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "843071781435",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:843071781435:web:2de601fb91fdd557eaba1e",
};

/** بيتفعّل لما يبقى فيه إعداد صالح، ولو مش موجود الموقع بيفضل شغال عادي. */
export const firebaseEnabled = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

let app: FirebaseApp | undefined;
let db: Firestore | undefined;

if (firebaseEnabled) {
  app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  db = getFirestore(app);
}

export { app, db };

export interface OrderItemPayload {
  id: string;
  label: string;
  qty: number;
  unit: number;
}

export interface OrderPayload {
  number: string;
  name: string;
  mobile: string;
  fulfill: "delivery" | "pickup";
  address: string;
  time: string;
  pay: "cash" | "vodafone" | "instapay";
  items: OrderItemPayload[];
  subtotal: number;
  deliveryFee: number;
  rewardUsed: boolean;
  total: number;
}

/**
 * تسجيل الطلب في Firestore (مجموعة orders).
 * best-effort: أي خطأ بيتسجل في الكونسول من غير ما يعطّل إتمام الطلب أو إرساله واتساب.
 */
export async function saveOrderToFirestore(order: OrderPayload): Promise<void> {
  if (!db) return;
  try {
    const { addDoc, collection, serverTimestamp } = await import("firebase/firestore");
    await addDoc(collection(db, "orders"), {
      ...order,
      status: "new",
      createdAt: serverTimestamp(),
      clientCreatedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.warn("تعذّر تسجيل الطلب في Firestore", err);
  }
}
