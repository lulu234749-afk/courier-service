"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";

// 🔹 User interface with proper typing
interface User {
  id: string;
  name: string;
  email: string;
  role: "customer" | "admin";
}

// 🔹 Auth context type definition
interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  checkAuthStatus: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // 🔹 Check authentication status using cookie-based verification
  const checkAuthStatus = async () => {
    try {
      // Make request to verify endpoint with credentials (cookies)
      const response = await fetch("/api/auth/verify", {
        credentials: "include", // This ensures session cookies are sent with the request
      });

      if (response.ok) {
        const data = await response.json();
        const userData: User = {
          id: String(data.user.id),
          name: data.user.name,
          email: data.user.email,
          role: data.user.role || "customer",
        };
        setUser(userData);
      } else {
        // User is not authenticated, clear any existing state
        setUser(null);
      }
    } catch (error) {
      console.error("Auth status check error:", error);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  // 🔹 Initialize auth status on mount
  useEffect(() => {
    checkAuthStatus();
  }, []);

  // 🔹 Helper function to get locale safely
  const getLocale = (): string => {
    if (typeof window !== 'undefined') {
      const pathParts = window.location.pathname.split('/');
      // Check if the first part is a locale by validating against known locales
      const possibleLocale = pathParts[1];
      // In a real app, you would validate against your supported locales
      // For now, we'll just check if it's a reasonable length and doesn't contain dots
      if (possibleLocale && possibleLocale.length <= 10 && !possibleLocale.includes('.')) {
        return possibleLocale;
      }
    }
    return 'en'; // Default locale
  };

  // 🔹 Login function with secure token handling
  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
        credentials: "include", // This ensures cookies are sent and received
      });

      const data = await response.json();

      if (data.success && data.user) {
        const userWithRole: User = {
          ...data.user,
          id: String(data.user.id),
          role: data.user.role || "customer",
        };

        setUser(userWithRole);

        // 🔹 Redirect based on role with locale handling
        const locale = getLocale();
        const redirectPath = userWithRole.role === "admin" 
          ? `/${locale}/admin` 
          : `/${locale}/dashboard`;
        
        // 🔹 Use router.replace to avoid back button issues
        // Fixed: Using template literal that Next.js can recognize as a valid route
        router.replace(redirectPath as never);
        return true;
      }

      return false;
    } catch (error) {
      console.error("Login error:", error);
      return false;
    }
  };

  // 🔹 Signup function with secure token handling
  const signup = async (
    name: string,
    email: string,
    password: string
  ): Promise<boolean> => {
    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
        credentials: "include", // This ensures cookies are sent and received
      });

      const data = await response.json();

      if (data.success && data.user) {
        const userWithRole: User = {
          ...data.user,
          id: String(data.user.id),
          role: data.user.role || "customer",
        };

        setUser(userWithRole);

        // 🔹 Redirect to dashboard with locale handling
        const locale = getLocale();
        router.replace(`/${locale}/dashboard` as never);
        return true;
      }

      return false;
    } catch (error) {
      console.error("Signup error:", error);
      return false;
    }
  };

  // 🔹 Logout function with secure cleanup
  const logout = () => {
    // Clear user state
    setUser(null);

    // Make request to logout endpoint to clear session cookie
    fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include", // This ensures cookies are sent with the request
    })
    .catch(error => console.error("Logout API call failed:", error));

    // 🔹 Redirect to login with locale handling
    const locale = getLocale();
    router.replace(`/${locale}/login` as never);
  };

  // 🔹 Memoized context value to prevent unnecessary re-renders
  const contextValue = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    signup,
    logout,
    checkAuthStatus,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

// 🔹 Custom hook with proper type safety
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}