
import { useCallback, useMemo, useState } from "react";

import { loginUser, registerUser } from "../api/auth";
import { AuthContext } from "./authContext";


const getInitialUser = () => {

  const token = localStorage.getItem("access_token");
  const username = localStorage.getItem("username");

  if (token && username) {
    return { username };
  }

  return null;

};


export const AuthProvider = ({ children }) => {

  const [user, setUser] = useState(getInitialUser);


  const login = useCallback(async ({ username, password }) => {

    const data = await loginUser({
      username,
      password
    });

    localStorage.setItem("access_token", data.access);
    localStorage.setItem("refresh_token", data.refresh);
    localStorage.setItem("username", username);

    setUser({ username });

    return data;

  }, []);


  const register = useCallback(
    async ({ username, email, password }) => {

      await registerUser({
        username,
        email,
        password
      });

      return login({ username, password });

    },
    [login]
  );


  const logout = useCallback(() => {

    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("username");

    setUser(null);

  }, []);


  const value = useMemo(
    () => ({

      user,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,

    }),
    [user, login, register, logout]
  );


  return (

    <AuthContext.Provider value={value}>

      {children}

    </AuthContext.Provider>

  );

};
