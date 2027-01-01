import { useEffect, useState } from "react";
import { AuthContext } from "./AuthContext";
import { getCurrentUser, loginUser, logoutUser } from "../api/auth";
import { useToast } from "../hooks/useToast";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    function handleUnauthorized(e) {
      setUser(null);
      if (e.detail?.message) {
        toast(e.detail.message, "error");
      }
    }
    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, [toast]);

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((data) => {
        if (!active) return;
        setUser(data?.user || null);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function refreshUser() {
    try {
      const data = await getCurrentUser();
      setUser(data?.user || null);
    } catch {
      setUser(null);
    }
  }

  async function login(credentials, role) {
    const payload = role ? { ...credentials, role } : credentials;
    const data = await loginUser(payload);
    setUser(data.user);
    return data.user;
  }

  async function logout() {
    try {
      await logoutUser();
    } finally {
      setUser(null);
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}
