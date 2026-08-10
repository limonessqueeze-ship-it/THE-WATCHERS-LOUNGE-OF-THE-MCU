import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  updateProfile,
  deleteUser,
  User,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { auth, googleProvider, db } from './firebase';
import { UserProfile, FanRank } from '../types';

export const DEFAULT_AVATAR = 'https://images.unsplash.com/photo-1563089145-599997674d42?w=150&auto=format&fit=crop&q=80';

export const PRESET_AVATARS = [
  { id: 'default', name: 'Agente Multiversal', url: DEFAULT_AVATAR }
];

/**
 * Procesa y comprime imágenes subidas desde la computadora/galería del usuario
 */
export function resizeAndCompressImage(file: File, maxWidth = 350, maxHeight = 350): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('El archivo seleccionado no es una imagen válida.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Error al leer el archivo de tu equipo.'));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Error al procesar la imagen seleccionada.'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(e.target?.result as string);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        // Generar Data URL liviana en formato JPEG
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        resolve(dataUrl);
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Creates or retrieves user profile document from Firestore
 */
export async function fetchOrCreateUserProfile(firebaseUser: User, extraData?: Partial<UserProfile>): Promise<UserProfile> {
  const userRef = doc(db, 'users', firebaseUser.uid);
  const rawAlias = extraData?.username || firebaseUser.email?.split('@')[0] || `agente_${firebaseUser.uid.substring(0, 5)}`;
  const formattedUsername = rawAlias.startsWith('@') ? rawAlias : `@${rawAlias.toLowerCase().replace(/\s+/g, '_')}`;

  const defaultProfile: UserProfile = {
    uid: firebaseUser.uid,
    email: firebaseUser.email,
    username: formattedUsername,
    displayName: extraData?.displayName || firebaseUser.displayName || rawAlias,
    avatarUrl: extraData?.avatarUrl || firebaseUser.photoURL || DEFAULT_AVATAR,
    fanRank: extraData?.fanRank || 'Civil',
    bio: extraData?.bio || 'Analizando teorías y eventos Nexus en el Multiverso.',
    createdAt: new Date().toISOString(),
    publishedTheoriesCount: 0,
    savedReviewsCount: 0,
    nexusEventPoints: 150,
  };

  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }

    await setDoc(userRef, defaultProfile);
    return defaultProfile;
  } catch (error) {
    console.warn('Firestore user profile fetch/create notice:', error);
    return defaultProfile;
  }
}

/**
 * Registro con Correo y Contraseña
 */
export async function registerWithEmailPassword(
  email: string,
  pass: string,
  username: string,
  displayName: string,
  fanRank: FanRank,
  avatarUrl: string
): Promise<UserProfile> {
  const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
  const user = userCredential.user;

  const formattedAlias = username.startsWith('@') ? username : `@${username}`;

  // Update Auth Profile
  await updateProfile(user, {
    displayName: displayName || username,
    photoURL: avatarUrl,
  });

  // Create Firestore document
  const profile = await fetchOrCreateUserProfile(user, {
    username: formattedAlias,
    displayName: displayName || username,
    fanRank,
    avatarUrl,
  });

  return profile;
}

/**
 * Inicio de Sesión con Correo y Contraseña
 */
export async function loginWithEmailPassword(email: string, pass: string): Promise<UserProfile> {
  const userCredential = await signInWithEmailAndPassword(auth, email, pass);
  return await fetchOrCreateUserProfile(userCredential.user);
}

/**
 * Inicio de Sesión con Google
 */
export async function loginWithGoogle(): Promise<UserProfile> {
  const result = await signInWithPopup(auth, googleProvider);
  return await fetchOrCreateUserProfile(result.user);
}

/**
 * Cierre de Sesión
 */
export async function logoutUser(): Promise<void> {
  await signOut(auth);
}

/**
 * Eliminar Cuenta del Usuario Actual (Firestore + Auth)
 */
export async function deleteCurrentUserAccount(): Promise<void> {
  const firebaseUser = auth.currentUser;
  if (!firebaseUser) return;

  try {
    const userRef = doc(db, 'users', firebaseUser.uid);
    await deleteDoc(userRef);
  } catch (err) {
    console.warn('Notice deleting Firestore profile:', err);
  }

  try {
    await deleteUser(firebaseUser);
  } catch (err) {
    console.warn('Notice deleting Firebase Auth user:', err);
    await signOut(auth);
  }
}

/**
 * Actualizar Perfil de Usuario en Firestore
 */
export async function updateUserProfileDoc(uid: string, updates: Partial<UserProfile>): Promise<void> {
  try {
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, updates);
  } catch (error) {
    console.warn('Firestore update profile notice:', error);
  }

  const currentUser = auth.currentUser;
  if (currentUser && currentUser.uid === uid) {
    try {
      await updateProfile(currentUser, {
        displayName: updates.displayName || currentUser.displayName || undefined,
        photoURL: updates.avatarUrl || currentUser.photoURL || undefined,
      });
    } catch (authErr) {
      console.warn('Auth profile update notice:', authErr);
    }
  }
}

export const GUEST_USER_KEY = 'watchers_guest_user_profile';

export function getGuestUserProfile(): UserProfile | null {
  try {
    const saved = localStorage.getItem(GUEST_USER_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export function createGuestUserProfile(
  displayName = 'Agente Invitado',
  username = '@agente_nexus',
  fanRank: FanRank = 'Variante de Loki',
  avatarUrl = DEFAULT_AVATAR
): UserProfile {
  const formattedAlias = username.startsWith('@') ? username : `@${username}`;
  const guestProfile: UserProfile = {
    uid: `guest_${Date.now()}`,
    email: 'invitado@nexuswatchers.com',
    username: formattedAlias,
    displayName: displayName || 'Agente Invitado',
    avatarUrl: avatarUrl || DEFAULT_AVATAR,
    fanRank,
    bio: 'Explorador del Multiverso en modo invitado.',
    createdAt: new Date().toISOString(),
    publishedTheoriesCount: 0,
    savedReviewsCount: 0,
    nexusEventPoints: 500,
  };
  localStorage.setItem(GUEST_USER_KEY, JSON.stringify(guestProfile));
  return guestProfile;
}

export function removeGuestUserProfile() {
  localStorage.removeItem(GUEST_USER_KEY);
}

/**
 * Suscripción a Cambios de Estado de Autenticación
 */
export function subscribeToAuthChanges(onProfileLoaded: (profile: UserProfile | null) => void) {
  return onAuthStateChanged(auth, async (firebaseUser) => {
    if (firebaseUser) {
      try {
        const profile = await fetchOrCreateUserProfile(firebaseUser);
        onProfileLoaded(profile);
      } catch (err) {
        console.error('Error fetching user profile:', err);
        onProfileLoaded(getGuestUserProfile());
      }
    } else {
      onProfileLoaded(getGuestUserProfile());
    }
  });
}
