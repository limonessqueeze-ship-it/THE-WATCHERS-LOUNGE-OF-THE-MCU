import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, FanRank } from '../types';
import {
  subscribeToAuthChanges,
  registerWithEmailPassword,
  loginWithEmailPassword,
  loginWithGoogle,
  logoutUser,
  deleteCurrentUserAccount,
  updateUserProfileDoc,
  createGuestUserProfile,
  removeGuestUserProfile,
} from '../lib/authService';

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  profileModalOpen: boolean;
  setProfileModalOpen: (open: boolean) => void;
  register: (
    email: string,
    pass: string,
    username: string,
    displayName: string,
    fanRank: FanRank,
    avatarUrl: string
  ) => Promise<UserProfile>;
  login: (email: string, pass: string) => Promise<UserProfile>;
  loginGoogle: () => Promise<UserProfile>;
  loginGuest: (displayName?: string, username?: string, fanRank?: FanRank) => Promise<UserProfile>;
  logout: () => Promise<void>;
  deleteAccount: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  updateUserCoins: (deltaCoins: number) => Promise<void>;
  claimDailyReward: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges((profile) => {
      setUser(profile);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleRegister = async (
    email: string,
    pass: string,
    username: string,
    displayName: string,
    fanRank: FanRank,
    avatarUrl: string
  ) => {
    const profile = await registerWithEmailPassword(
      email,
      pass,
      username,
      displayName,
      fanRank,
      avatarUrl
    );
    setUser(profile);
    setAuthModalOpen(false);
    return profile;
  };

  const handleLogin = async (email: string, pass: string) => {
    const profile = await loginWithEmailPassword(email, pass);
    setUser(profile);
    setAuthModalOpen(false);
    return profile;
  };

  const handleLoginGoogle = async () => {
    const profile = await loginWithGoogle();
    setUser(profile);
    setAuthModalOpen(false);
    return profile;
  };

  const handleLoginGuest = async (displayName?: string, username?: string, fanRank?: FanRank) => {
    const profile = createGuestUserProfile(displayName, username, fanRank);
    setUser(profile);
    setAuthModalOpen(false);
    return profile;
  };

  const handleLogout = async () => {
    removeGuestUserProfile();
    await logoutUser();
    setUser(null);
    setProfileModalOpen(false);
  };

  const handleDeleteAccount = async () => {
    await deleteCurrentUserAccount();
    setUser(null);
    setProfileModalOpen(false);
  };

  const handleUpdateProfile = async (updates: Partial<UserProfile>) => {
    if (!user) return;
    await updateUserProfileDoc(user.uid, updates);
    setUser((prev) => (prev ? { ...prev, ...updates } : null));
  };

  const handleUpdateUserCoins = async (deltaCoins: number) => {
    if (!user) return;
    const newCoins = Math.max(0, user.nexusEventPoints + deltaCoins);
    await updateUserProfileDoc(user.uid, { nexusEventPoints: newCoins });
    setUser((prev) => (prev ? { ...prev, nexusEventPoints: newCoins } : null));
  };

  const handleClaimDailyReward = async () => {
    if (!user) return;
    const newCoins = user.nexusEventPoints + 100;
    await updateUserProfileDoc(user.uid, { nexusEventPoints: newCoins });
    setUser((prev) => (prev ? { ...prev, nexusEventPoints: newCoins } : null));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authModalOpen,
        setAuthModalOpen,
        profileModalOpen,
        setProfileModalOpen,
        register: handleRegister,
        login: handleLogin,
        loginGoogle: handleLoginGoogle,
        loginGuest: handleLoginGuest,
        logout: handleLogout,
        deleteAccount: handleDeleteAccount,
        updateProfile: handleUpdateProfile,
        updateUserCoins: handleUpdateUserCoins,
        claimDailyReward: handleClaimDailyReward,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
