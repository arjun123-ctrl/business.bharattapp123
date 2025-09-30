// context/UserContext.js
"use client";

import { createContext, useContext, useState, useEffect } from "react";
import Cookies from "js-cookie";

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState({ user_id: null, user_name: null, user_email: null });

  useEffect(() => {
    const user_id = Cookies.get("user_id");
    const user_name = Cookies.get("user_name");
    const user_email = Cookies.get("user_email");

    setUser({ user_id, user_name, user_email });
  }, []);

  const logout = () => {
    Cookies.remove("user_id");
    Cookies.remove("user_name");
    Cookies.remove("user_email");
    setUser({ user_id: null, user_name: null, user_email: null });
  };

  return (
    <UserContext.Provider value={{ user, logout }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);
