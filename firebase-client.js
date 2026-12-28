/* ==========================================================
   RKS UseVerse — Firebase Auth & Firestore Enterprise Client
   Uses Firebase Web SDK v11 ESM with strict owner scoping
   ========================================================== */

import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js';
import {
  getFirestore,
  doc,
  setDoc,
  deleteDoc,
  collection,
  query,
  where,
  onSnapshot
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js';

const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write'
};

let auth = null;
let db = null;
let initPromise = null;
let unsubState = null;
let unsubCustom = null;

function handleFirestoreError(error, operationType, path) {
  const u = auth ? auth.currentUser : null;
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: u ? u.uid : null,
      email: u ? u.email : null,
      emailVerified: u ? u.emailVerified : null,
      isAnonymous: u ? u.isAnonymous : null,
      tenantId: u ? u.tenantId : null,
      providerInfo: (u && u.providerData ? u.providerData : []).map((p) => ({
        providerId: p.providerId,
        email: p.email
      }))
    }
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

function getStandaloneUrl() {
  const u = new URL(window.location.href);
  if (u.hostname === '127.0.0.1') u.hostname = 'localhost';
  return u.toString();
}

function redirectFromLoopbackIp() {
  const u = new URL(window.location.href);
  if (u.hostname === '127.0.0.1') {
    u.hostname = 'localhost';
    window.location.replace(u.toString());
    return true;
  }
  return false;
}

async function init() {
  if (initPromise) return initPromise;
  initPromise = (async () => {
    const res = await fetch('./firebase-applet-config.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error('Unable to load Firebase configuration');
    const cfg = await res.json();
    const app = initializeApp(cfg);
    auth = getAuth(app);
    db = getFirestore(app, cfg.firestoreDatabaseId);
    return { app, auth, db };
  })();
  return initPromise;
}

function clearSubscriptions() {
  if (unsubState) {
    unsubState();
    unsubState = null;
  }
  if (unsubCustom) {
    unsubCustom();
    unsubCustom = null;
  }
}

async function signInWithGoogle() {
  await init();
  if (redirectFromLoopbackIp()) return null;

  const isEmbedded = window.self !== window.top;
  if (isEmbedded) {
    const err = new Error('embedded-preview');
    err.code = 'auth/embedded-preview';
    err.standaloneUrl = getStandaloneUrl();
    throw err;
  }

  try {
    const provider = new GoogleAuthProvider();
    const cred = await signInWithPopup(auth, provider);
    return cred.user;
  } catch (err) {
    if (
      err &&
      (err.code === 'auth/popup-blocked' ||
        err.code === 'auth/popup-closed-by-user' ||
        err.code === 'auth/cancelled-popup-request' ||
        err.code === 'auth/unauthorized-domain')
    ) {
      err.standaloneUrl = getStandaloneUrl();
    }
    throw err;
  }
}

async function signOutUser() {
  await init();
  clearSubscriptions();
  await signOut(auth);
}

function subscribeAuth(handlers) {
  init()
    .then(() => {
      onAuthStateChanged(auth, (user) => {
        clearSubscriptions();
        handlers.onUserChange(user);
        if (!user) return;

        // Subscribe to private user workspace state
        const stateRef = doc(db, 'userStates', user.uid);
        unsubState = onSnapshot(
          stateRef,
          (snap) => {
            handlers.onUserState(snap.exists() ? snap.data() : null);
          },
          (err) => handleFirestoreError(err, OperationType.GET, `userStates/${user.uid}`)
        );

        // Subscribe strictly to caller-owned custom apps (matches firestore.rules)
        const appsQuery = query(
          collection(db, 'customApps'),
          where('ownerId', '==', user.uid)
        );
        unsubCustom = onSnapshot(
          appsQuery,
          (snap) => {
            const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            handlers.onCustomApps(list);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'customApps')
        );
      });
    })
    .catch((err) => {
      console.error('Firebase init failed:', err);
      if (handlers.onError) handlers.onError(err);
    });
}

async function saveUserState(stateSnapshot) {
  await init();
  const user = auth.currentUser;
  if (!user) return;
  const path = `userStates/${user.uid}`;
  const payload = {
    ownerId: user.uid,
    theme: stateSnapshot.theme === 'light' ? 'light' : 'dark',
    favorites: Array.isArray(stateSnapshot.favorites) ? stateSnapshot.favorites.slice(0, 50) : [],
    installed: Array.isArray(stateSnapshot.installed) ? stateSnapshot.installed.slice(0, 50) : [],
    recent: Array.isArray(stateSnapshot.recent) ? stateSnapshot.recent.slice(0, 8) : [],
    launches: Number.isFinite(stateSnapshot.launches) ? Math.max(0, Math.min(1000000000, Math.trunc(stateSnapshot.launches))) : 0,
    highScore: Number.isFinite(stateSnapshot.highScore) ? Math.max(0, Math.min(1000000, Math.trunc(stateSnapshot.highScore))) : 0,
    orbitBest: Number.isFinite(stateSnapshot.orbitBest) ? Math.max(0, Math.min(1000000, Math.trunc(stateSnapshot.orbitBest))) : 0,
    rxBest: Number.isFinite(stateSnapshot.rxBest) ? Math.max(0, Math.min(600000, Math.trunc(stateSnapshot.rxBest))) : 0,
    memBest: ['easy', 'normal', 'pro'].reduce((acc, k) => {
      const v = stateSnapshot.memBest && stateSnapshot.memBest[k];
      if (Number.isFinite(v) && v > 0) acc[k] = Math.min(1000, Math.trunc(v));
      return acc;
    }, {}),
    typerBest: ['easy', 'normal', 'pro'].reduce((acc, k) => {
      const v = stateSnapshot.typerBest && stateSnapshot.typerBest[k];
      if (Number.isFinite(v) && v > 0) acc[k] = Math.min(500, Math.trunc(v));
      return acc;
    }, {}),
    sfxMuted: Boolean(stateSnapshot.sfxMuted),
    noteText: typeof stateSnapshot.noteText === 'string' ? stateSnapshot.noteText.slice(0, 20000) : '',
    codeSnippet: typeof stateSnapshot.codeSnippet === 'string' ? stateSnapshot.codeSnippet.slice(0, 20000) : '',
    chroma:
      stateSnapshot.chroma && typeof stateSnapshot.chroma === 'object'
        ? {
            c1: /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(String(stateSnapshot.chroma.c1 || '')) ? String(stateSnapshot.chroma.c1) : '#9333ea',
            c2: /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(String(stateSnapshot.chroma.c2 || '')) ? String(stateSnapshot.chroma.c2) : '#22d3ee',
            angle: Number.isFinite(stateSnapshot.chroma.angle) ? Math.max(0, Math.min(360, Number(stateSnapshot.chroma.angle))) : 135
          }
        : { c1: '#9333ea', c2: '#22d3ee', angle: 135 },
    bookmarks: Array.isArray(stateSnapshot.bookmarks) ? stateSnapshot.bookmarks.slice(0, 30) : [],
    vault: Array.isArray(stateSnapshot.vault) ? stateSnapshot.vault.slice(0, 30) : [],
    driveFiles: Array.isArray(stateSnapshot.driveFiles) ? stateSnapshot.driveFiles.slice(0, 20) : [],
    updatedAt: new Date().toISOString()
  };
  try {
    await setDoc(doc(db, 'userStates', user.uid), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

async function createCustomApp(appData) {
  await init();
  const user = auth.currentUser;
  if (!user) throw new Error('auth-required');
  const appId = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const path = `customApps/${appId}`;
  const payload = {
    ownerId: user.uid,
    title: String(appData.title).slice(0, 32),
    subtitle: String(appData.subtitle).slice(0, 36),
    category: ['apps', 'games', 'tools', 'webapps'].includes(appData.category) ? appData.category : 'webapps',
    badge: ['NEW', 'HOT', 'UPD'].includes(appData.badge) ? appData.badge : 'NEW',
    sandbox: String(appData.sandbox || 'web').slice(0, 24),
    description: String(appData.description).slice(0, 220),
    createdAt: new Date().toISOString()
  };
  try {
    await setDoc(doc(db, 'customApps', appId), payload);
    return { id: appId, ...payload };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

async function removeCustomApp(appId) {
  await init();
  const user = auth.currentUser;
  if (!user) throw new Error('auth-required');
  const path = `customApps/${appId}`;
  try {
    await deleteDoc(doc(db, 'customApps', appId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

async function createCommunitySignup(email, interest) {
  await init();
  const user = auth.currentUser;
  if (!user) throw new Error('auth-required');
  const signupId = `signup-${user.uid}-${Date.now()}`;
  const path = `communitySignups/${signupId}`;
  const payload = {
    ownerId: user.uid,
    email: String(email).trim().slice(0, 160),
    interest: String(interest || 'All').trim().slice(0, 32),
    createdAt: new Date().toISOString()
  };
  try {
    await setDoc(doc(db, 'communitySignups', signupId), payload);
    return { id: signupId, ...payload };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

window.RksFirebase = {
  init,
  getCurrentUser: () => (auth ? auth.currentUser : null),
  getStandaloneUrl,
  signInWithGoogle,
  signOutUser,
  subscribeAuth,
  saveUserState,
  createCustomApp,
  removeCustomApp,
  createCommunitySignup
};
