import { useEffect, useState } from "react";
import { AuthContext } from "./AuthContext";
import { getCurrentUser, loginUser, logoutUser } from "../api/auth";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((data) => {
        if (!active) return;
        setUser(data?.user?.role === "admin" ? data.user : null);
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
      setUser(data?.user?.role === "admin" ? data.user : null);
    } catch {
      setUser(null);
    }
  }

  async function login(credentials) {
    const data = await loginUser({ ...credentials, adminOnly: true });
    if (data?.user?.role !== "admin") {
      throw new Error("Access denied. Administrator account required.");
    }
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
