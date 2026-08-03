import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  updateProfile,
  User,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { auth, googleProvider, db } from './firebase';
import { UserProfile, FanRank } from '../types';

export const PRESET_AVATARS = [
  { id: 'loki', name: 'Loki', url: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=150&auto=format&fit=crop&q=80' },
  { id: 'watcher', name: 'The Watcher', url: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=150&auto=format&fit=crop&q=80' },
  { id: 'iron', name: 'Reactor Arc', url: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=150&auto=format&fit=crop&q=80' },
  { id: 'strange', name: 'Arte Místico', url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=150&auto=format&fit=crop&q=80' },
  { id: 'tva', name: 'Insignia AVT', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80' },
  { id: 'scarlet', name: 'Magia Caos', url: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=150&auto=format&fit=crop&q=80' },
];

/**
 * Creates or retrieves user profile document from Firestore
 */
export async function fetchOrCreateUserProfile(firebaseUser: User, extraData?: Partial<UserProfile>): Promise<UserProfile> {
  const userRef = doc(db, 'users', firebaseUser.uid);
  const snap = await getDoc(userRef);

  if (snap.exists()) {
    return snap.data() as UserProfile;
  }

  // Generate username handle from display name or email
  const rawAlias = extraData?.username || firebaseUser.email?.split('@')[0] || `agente_${firebaseUser.uid.substring(0, 5)}`;
  const formattedUsername = rawAlias.startsWith('@') ? rawAlias : `@${rawAlias.toLowerCase().replace(/\s+/g, '_')}`;

  const newProfile: UserProfile = {
    uid: firebaseUser.uid,
    email: firebaseUser.email,
    username: formattedUsername,
    displayName: extraData?.displayName || firebaseUser.displayName || rawAlias,
    avatarUrl: extraData?.avatarUrl || firebaseUser.photoURL || PRESET_AVATARS[0].url,
    fanRank: extraData?.fanRank || 'Civil',
    bio: extraData?.bio || 'Analisando teorías y eventos Nexus en el Multiverso.',
    createdAt: new Date().toISOString(),
    publishedTheoriesCount: 0,
    savedReviewsCount: 0,
    nexusEventPoints: 150,
  };

  await setDoc(userRef, newProfile);
  return newProfile;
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
 * Actualizar Perfil de Usuario en Firestore
 */
export async function updateUserProfileDoc(uid: string, updates: Partial<UserProfile>): Promise<void> {
  const userRef = doc(db, 'users', uid);
  await updateDoc(userRef, updates);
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
        onProfileLoaded(null);
      }
    } else {
      onProfileLoaded(null);
    }
  });
}
