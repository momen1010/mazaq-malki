"use client";

import { getApp, getApps, initializeApp } from "firebase/app";
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import {
  collection,
  doc,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";

/** نفس إعدادات الموقع، والمصادقة بتستخدم نفس تطبيق Firebase. */
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyCr6vl7DWApztJ1rz5MYvgzOInFiOYT5L8",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "al-mazaq-al-malaki.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "al-mazaq-al-malaki",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "al-mazaq-al-malaki.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "843071781435",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:843071781435:web:2de601fb91fdd557eaba1e",
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

/** الحساب الوحيد المسموح له بالدخول للوحة التحكم. */
export const OWNER_EMAIL = "memo70931@gmail.com";

export type OrderStatus = "new" | "preparing" | "out" | "done";

export interface AdminOrderItem { id?: string; label: string; qty: number; unit: number }

export interface AdminOrder {
  id: string;
  number: string;
  name: string;
  mobile: string;
  fulfill: "delivery" | "pickup" | string;
  address: string;
  time: string;
  pay: "cash" | "vodafone" | "instapay" | string;
  items: AdminOrderItem[];
  subtotal: number;
  deliveryFee: number;
  rewardUsed?: boolean;
  total: number;
  status: OrderStatus | string;
  createdAt?: { toDate: () => Date } | null;
  clientCreatedAt?: string;
}

export const STATUS_LABEL: Record<OrderStatus, string> = {
  new: "جديد",
  preparing: "قيد التجهيز",
  out: "في الطريق",
  done: "تم",
};

export const STATUS_NEXT: Partial<Record<OrderStatus, { to: OrderStatus; label: string }>> = {
  new: { to: "preparing", label: "ابدأ التجهيز" },
  preparing: { to: "out", label: "سلّمه للدليفري" },
  out: { to: "done", label: "تم التسليم" },
};

export function normalizeStatus(s: unknown): OrderStatus {
  if (s === "preparing" || s === "out" || s === "done") return s;
  return "new";
}

export const signInWithGoogle = () => signInWithPopup(auth, new GoogleAuthProvider());
export const signOutAdmin = () => signOut(auth);
export const watchAuth = (cb: (u: User | null) => void) => onAuthStateChanged(auth, cb);

/** الطلبات الحية من Firestore، مرتبة بالأحدث. */
export function watchOrders(cb: (orders: AdminOrder[]) => void, onError: (e: unknown) => void) {
  const q = query(collection(db, "orders"), orderBy("createdAt", "desc"), limit(200));
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AdminOrder, "id">) }))),
    onError,
  );
}

export async function setOrderStatus(id: string, status: OrderStatus) {
  await updateDoc(doc(db, "orders", id), { status, updatedAt: serverTimestamp() });
}

export interface ProductOverride {
  price?: number;
  available?: boolean;
  name?: string;
}

/** تعديلات المنتجات بتتحفظ في مجموعة products، ولوحة التحكم هي اللي بتقراها. */
export function watchProductOverrides(cb: (rows: Record<string, ProductOverride>) => void, onError: (e: unknown) => void) {
  return onSnapshot(
    collection(db, "products"),
    (snap) => {
      const out: Record<string, ProductOverride> = {};
      snap.docs.forEach((d) => { out[d.id] = d.data() as ProductOverride; });
      cb(out);
    },
    onError,
  );
}

export async function saveProductOverride(id: string, patch: ProductOverride) {
  await setDoc(doc(db, "products", id), { ...patch, updatedAt: serverTimestamp() }, { merge: true });
}
