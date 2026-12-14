import { createContext, useCallback, useContext, useMemo } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage.js";
import { useActivityStore } from "../store/activityStore.js";

// CONTEXT API (3 of 3): who is logged in.
//
// !!! THIS IS A DEMONSTRATION, NOT REAL AUTHENTICATION !!!
// Accounts and passwords are kept in the browser's localStorage, which anybody
// using this browser can read, copy or edit in the developer tools. Real
// applications send the password to a server that stores only a salted hash
// and hands back a session. There is no server here on purpose, so this
// login must never protect anything valuable and you must never type a real
// password into it. See SECURITY notes in README.md / ARCHITECTURE.md.
export const AUTH_DEMO_WARNING =
  "Demo only: accounts live in this browser's localStorage and are NOT secure. Do not use a real password.";

const AuthContext = createContext(null);

// the "user" we share with the app never includes the password
function makeSafeUser(account) {
  return {
    fullName: account.fullName,
    email: account.email,
    role: account.role,
    age: account.age,
  };
}

export function AuthProvider({ children }) {
  const [storedAccounts, setAccounts] = useLocalStorage("nebula-accounts", []);
  const [user, setUser] = useLocalStorage("nebula-user", null);
  // useMemo keeps the same array between renders, so login/register keep a stable identity
  const accounts = useMemo(() => (Array.isArray(storedAccounts) ? storedAccounts : []), [storedAccounts]);

  const register = useCallback(
    (details) => {
      const alreadyExists = accounts.some(
        (account) => account.email.toLowerCase() === details.email.toLowerCase()
      );

      if (alreadyExists) {
        return { ok: false, message: "An account with this email already exists. Try logging in." };
      }

      setAccounts([...accounts, details]);
      setUser(makeSafeUser(details));
      useActivityStore.getState().logActivity("Created an account", "account");
      return { ok: true };
    },
    [accounts, setAccounts, setUser]
  );

  const login = useCallback(
    (email, password) => {
      const found = accounts.find(
        (account) => account.email.toLowerCase() === email.toLowerCase() && account.password === password
      );

      if (!found) {
        return { ok: false, message: "That email and password do not match any account." };
      }

      setUser(makeSafeUser(found));
      useActivityStore.getState().logActivity("Logged in", "account");
      return { ok: true };
    },
    [accounts, setUser]
  );

  const logout = useCallback(() => {
    setUser(null);
    useActivityStore.getState().logActivity("Logged out", "account");
  }, [setUser]);

  const value = useMemo(() => ({ user, register, login, logout }), [user, register, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
