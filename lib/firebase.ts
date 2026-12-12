"use client";

import { getApp, getApps, initializeApp } from "firebase/app";
import { initializeAppCheck, ReCaptchaV3Provider } from "firebase/app-check";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

/** إعدادات Firebase للموقع — نفس المشروع اللي فيه الطلبات والمنيو. */
export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyCr6vl7DWApztJ1rz5MYvgzOInFiOYT5L8",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "al-mazaq-al-malaki.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "al-mazaq-al-malaki",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "al-mazaq-al-malaki.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "843071781435",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:843071781435:web:2de601fb91fdd557eaba1e",
};

export const firebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

/**
 * App Check: بيثبت إن الطلبات جاية من الموقع نفسه مش من سكربت بره.
 * بيتفعّل أول ما مفتاح reCAPTCHA v3 يتحط في NEXT_PUBLIC_FIREBASE_APPCHECK_KEY،
 * وبيتجاهل بهدوء لو المفتاح مش موجود عشان الموقع ميقعش.
 */
// مفتاح الموقع العام لـ reCAPTCHA v3 (مش سِر — بيتبعت في المتصفح زي باقي مفاتيح Firebase).
export const appCheckKey = process.env.NEXT_PUBLIC_FIREBASE_APPCHECK_KEY || "6LeBF0YuAAAAAMaeTsa4nfQh-Jt41M8jT5P4xqOP";

// التفعيل مقفول لحد ما مزوّد App Check يتسجّل في Firebase ويتأكد إن الطلبات مش بتقع.
export const appCheckEnabled = process.env.NEXT_PUBLIC_FIREBASE_APPCHECK_ENABLED === "1";

if (typeof window !== "undefined" && appCheckKey && appCheckEnabled) {
  try {
    initializeAppCheck(firebaseApp, {
      provider: new ReCaptchaV3Provider(appCheckKey),
      isTokenAutoRefreshEnabled: true,
    });
  } catch {
    /* التهيئة بتتكرر مع hot reload — مش مشكلة */
  }
}
export const db = getFirestore(firebaseApp);
export const auth = getAuth(firebaseApp);
