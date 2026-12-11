"use client";

import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { auth, db } from "./firebase";

export { auth, db };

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

/* ===== الدخول بالإيميل والباسورد (لصاحب الفرع بس) ===== */

export const signInWithEmail = (email: string, password: string) =>
  signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);

/** أول مرة: بنعمل الحساب وبنبعت رسالة تأكيد على الإيميل. */
export async function createOwnerAccount(email: string, password: string) {
  const cred = await createUserWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
  await sendEmailVerification(cred.user);
  return cred.user;
}

export const sendResetLink = (email: string) =>
  sendPasswordResetEmail(auth, email.trim().toLowerCase());

export async function resendVerification() {
  const u = auth.currentUser;
  if (!u) throw new Error("مفيش حساب مسجّل دخول");
  await sendEmailVerification(u);
}

/** بعد ما يدوس على لينك التأكيد في الإيميل: بنقرا حالة الحساب من جديد. */
export async function refreshVerification(): Promise<{ email: string | null; verified: boolean }> {
  const u = auth.currentUser;
  if (!u) return { email: null, verified: false };
  await u.reload();
  return { email: auth.currentUser?.email ?? u.email, verified: !!auth.currentUser?.emailVerified };
}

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
