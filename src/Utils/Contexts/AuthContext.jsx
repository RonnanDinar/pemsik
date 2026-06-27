import { createContext, useContext, useState } from "react";

const AuthStateContext = createContext({
  user: null,
  setUser: () => {},
  hasPermission: () => false,
});

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    localStorage.removeItem("user");
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, _setUser] = useState(getStoredUser());

  const setUser = (userData) => {
    _setUser(userData);

    if (userData) {
      localStorage.setItem("user", JSON.stringify(userData));
    } else {
      localStorage.removeItem("user");
    }
  };

  const hasPermission = (permission) => {
    return Boolean(user?.permission?.includes(permission));
  };

  return (
    <AuthStateContext.Provider value={{ user, setUser, hasPermission }}>
      {children}
    </AuthStateContext.Provider>
  );
};

export const useAuthStateContext = () => useContext(AuthStateContext);
