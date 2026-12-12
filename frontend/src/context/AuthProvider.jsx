
import { useState } from "react";

import { loginUser, registerUser } from "../api/auth";
import { AuthContext } from "./authContext";


// Check localStorage so the user stays logged in after a page refresh

const getSavedUser = () => {

  const token = localStorage.getItem("access_token");
  const username = localStorage.getItem("username");

  if (token && username) {
    return { username };
  }

  return null;

};


export const AuthProvider = ({ children }) => {

  const [user, setUser] = useState(getSavedUser);


  const login = async ({ username, password }) => {

    const data = await loginUser({
      username,
      password
    });

    localStorage.setItem("access_token", data.access);
    localStorage.setItem("refresh_token", data.refresh);
    localStorage.setItem("username", username);

    setUser({ username });

    return data;

  };


  const register = async ({ username, email, password }) => {

    await registerUser({
      username,
      email,
      password
    });

    // Automatically log the user in right after registration
    return login({ username, password });

  };


  const logout = () => {

    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("username");

    setUser(null);

  };


  const value = {
    user,
    isAuthenticated: Boolean(user),
    login,
    register,
    logout
  };


  return (

    <AuthContext.Provider value={value}>

      {children}

    </AuthContext.Provider>

  );

};
