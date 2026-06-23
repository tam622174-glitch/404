import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged, 
  User,
  browserLocalPersistence,
  inMemoryPersistence,
  setPersistence 
} from "firebase/auth";
import firebaseConfig from "../../firebase-applet-config.json";

// Safely initialize Firebase App and Auth with sandbox mitigation
let app: any = null;
let auth: any = null;
let provider: any = null;

try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  
  // Try configuring local persistence, fallback safely to memory if the iframe restricts storage
  setPersistence(auth, browserLocalPersistence)
    .catch(() => {
      return setPersistence(auth, inMemoryPersistence);
    })
    .catch((err) => {
      console.warn("Could not set auth persistence in current sandbox environment:", err);
    });

  // Use Google Auth Provider configured with required Gmail scopes
  provider = new GoogleAuthProvider();
  provider.addScope("https://mail.google.com/");
  provider.addScope("https://www.googleapis.com/auth/gmail.compose");
  provider.addScope("https://www.googleapis.com/auth/gmail.send");
  provider.addScope("https://www.googleapis.com/auth/gmail.readonly");
  provider.addScope("https://www.googleapis.com/auth/gmail.modify");
} catch (error) {
  console.error("Firebase Auth failed to initial load in this restricted iframe/sandbox:", error);
}

export { auth, provider };

let isSigningIn = false;
let cachedAccessToken: string | null = null;

// Initialize OAuth state listener
export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  if (!auth) {
    if (onAuthFailure) onAuthFailure();
    return () => {}; // return no-op function for unsubscribe
  }
  
  try {
    return onAuthStateChanged(auth, async (user: User | null) => {
      if (user) {
        if (cachedAccessToken) {
          if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
        } else {
          // Since Firebase doesn't persist the raw provider accessToken automatically on reload,
          // we keep the cached token or prompt the user if they need to fetch it.
          if (onAuthFailure) onAuthFailure();
        }
      } else {
        cachedAccessToken = null;
        if (onAuthFailure) onAuthFailure();
      }
    });
  } catch (err) {
    console.warn("onAuthStateChanged setup failed:", err);
    if (onAuthFailure) onAuthFailure();
    return () => {};
  }
};

// Initiate Google Sign-In with popup
export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  if (!auth || !provider) {
    throw new Error(
      "بوابات تشفير Google غير متاحة بسبب قيود الحماية داخل الـ iframe! يرجى كبس زر 'Open in new tab' على اليمين بالأعلى لتسجيل الدخول بأمان."
    );
  }
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    const token = credential?.accessToken;
    if (!token) {
      throw new Error("Failed to get Gmail access token from Firebase OAuth");
    }
    cachedAccessToken = token;
    return { user: result.user, accessToken: token };
  } catch (error: any) {
    console.error("Sign in error:", error);
    // User-friendly messaging for iframe constraints
    if (error.code === "auth/popup-blocked" || error.message?.includes("popup")) {
      throw new Error(
        "تم حظر نافذة تسجيل الدخول! يرجى النقر على زر 'Open in new tab' في أعلى اليمين لتشغيل التطبيق في صفحة مستقلة وتجنب قيود الإطار (iframe)."
      );
    }
    throw error;
  } finally {
    isSigningIn = false;
  }
};

// Retrieve cached access token
export const getAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

// Logout session
export const logout = async () => {
  if (auth) {
    try {
      await auth.signOut();
    } catch (e) {
      console.warn("Sign out errored:", e);
    }
  }
  cachedAccessToken = null;
};

