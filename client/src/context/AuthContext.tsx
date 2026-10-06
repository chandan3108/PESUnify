import React, { createContext, useContext, useEffect, useState } from "react";
import { api } from "../lib/api.js";
import { getSocket, disconnectSocket } from "../lib/socket.js";

export interface User {
  id: string;
  name: string;
  username?: string | null;
  namePrivacy?: string;
  email: string;
  department: string;
  semester: number;
  campus: string;
  role: string;
  verified: boolean;
  onboarded: boolean;
  avatarColor: string;
  bio?: string;
  visibility: string;
  safeMode: boolean;
  crossCampus: boolean;
  contactLinks: Record<string, string>;
  lookingFor: string[];
  status: string;
  statusUntil?: string | null;
  strikeCount: number;
  interests: { name: string; emoji: string }[];
  skills: { name: string; level: number }[];
  communities: { id: string; name: string; emoji: string; slug: string }[];
  unread: number;
  latestWarning?: { reason: string; at: string; action: string } | null;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
  login: (email: string, password: string) => Promise<any>;
  logout: () => Promise<void>;
  switchUser: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    try {
      const data = await api<{ user: User | null }>("/auth/me");
      setUser(data.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  useEffect(() => {
    if (!user) {
      disconnectSocket();
      return;
    }
    const socket = getSocket();

    const handleForceLogout = (data: { reason: string }) => {
      alert(`You were logged out: ${data.reason}`);
      setUser(null);
      window.location.href = "/login";
    };

    const handleNotification = () => {
      setUser((prev) => (prev ? { ...prev, unread: (prev.unread || 0) + 1 } : prev));
    };

    socket.on("force_logout", handleForceLogout);
    socket.on("notification", handleNotification);

    return () => {
      socket.off("force_logout", handleForceLogout);
      socket.off("notification", handleNotification);
    };
  }, [user?.id]);

  const login = async (email: string, password: string) => {
    const res = await api("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    if (!res.needsVerification) {
      await refreshUser();
    }
    return res;
  };

  const logout = async () => {
    await api("/auth/logout", { method: "POST" });
    disconnectSocket();
    setUser(null);
  };

  const switchUser = async (email: string) => {
    await login(email, "demo1234");
    window.location.reload();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        refreshUser,
        login,
        logout,
        switchUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
