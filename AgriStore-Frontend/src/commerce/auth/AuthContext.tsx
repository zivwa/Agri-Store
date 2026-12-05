import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../services/firebase";
import { api, localAuth } from "../services/api";
export type Role = "ADMIN" | "CUSTOMER" | null;
type User = { uid: string; email: string | null; displayName?: string | null };
export type LocalSession = {
  token: string;
  user: { id: string; email: string; name: string; role: Exclude<Role, null> };
};
type AuthState = {
  user: User | null;
  role: Role;
  loading: boolean;
  logout: () => Promise<void>;
  refreshRole: () => Promise<Role>;
  acceptSession: (session: LocalSession) => void;
};
const Context = createContext<AuthState | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null),
    [role, setRole] = useState<Role>(null),
    [loading, setLoading] = useState(true);
  const refreshRole = async (): Promise<Role> => {
    if (!localAuth && !auth?.currentUser) {
      setRole(null);
      return null;
    }
    if (!localAuth) await auth?.currentUser?.getIdToken(true);
    const { data } = await api.get<{ role: "ADMIN" | "CUSTOMER" }>("/auth/me");
    setRole(data.role);
    return data.role;
  };
  const acceptSession = (session: LocalSession) => {
    sessionStorage.setItem("agristore-session", session.token);
    setUser({
      uid: session.user.id,
      email: session.user.email,
      displayName: session.user.name,
    });
    setRole(session.user.role);
  };
  useEffect(() => {
    let active = true;
    const expired = () => {
      sessionStorage.removeItem("agristore-session");
      setUser(null);
      setRole(null);
    };
    window.addEventListener("agristore:unauthorized", expired);
    let unsubscribe = () => {};
    if (localAuth) {
      if (sessionStorage.getItem("agristore-session")) {
        api
          .get("/profile")
          .then(({ data }) => {
            if (active) {
              setUser({
                uid: data.id,
                email: data.email,
                displayName: data.name,
              });
              setRole(data.role);
            }
          })
          .catch(() => {
            if (active) expired();
          })
          .finally(() => {
            if (active) setLoading(false);
          });
      } else setLoading(false);
    } else if (auth) {
      unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
        if (!active) return;
        setLoading(true);
        setUser(currentUser);
        setRole(null);
        if (currentUser) {
          try {
            const { data } = await api.get("/auth/me");
            if (active) setRole(data.role);
          } catch {
            if (active) setRole(null);
          }
        }
        if (active) setLoading(false);
      });
    } else setLoading(false);
    return () => {
      active = false;
      unsubscribe();
      window.removeEventListener("agristore:unauthorized", expired);
    };
  }, []);
  const logout = async () => {
    if (localAuth) {
      try {
        await api.post("/auth/logout");
      } finally {
        sessionStorage.removeItem("agristore-session");
        setUser(null);
        setRole(null);
      }
    } else if (auth) await signOut(auth);
  };
  return (
    <Context.Provider
      value={{ user, role, loading, logout, refreshRole, acceptSession }}
    >
      {children}
    </Context.Provider>
  );
}
export function useAuth() {
  const value = useContext(Context);
  if (!value) throw new Error("AuthProvider missing");
  return value;
}
