import React, { createContext, useContext, useMemo, useState } from "react";

const AuthContext = createContext(null);

function readSession() {
  try {
    return JSON.parse(localStorage.getItem("printsd_session") || "null");
  } catch (_error) {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [session, setSessionState] = useState(readSession);

  function setSession(nextSession) {
    setSessionState(nextSession);
    if (nextSession) {
      localStorage.setItem("printsd_session", JSON.stringify(nextSession));
      localStorage.setItem("printsd_token", nextSession.token);
    } else {
      localStorage.removeItem("printsd_session");
      localStorage.removeItem("printsd_token");
    }
  }

  const value = useMemo(() => ({ session, setSession }), [session]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
