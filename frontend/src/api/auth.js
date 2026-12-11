import apiClient from "./client";

export const registerUser = async ({ username, email, password }) => {
  const { data } = await apiClient.post("/auth/register/", {
    username,
    email,
    password,
  });
  return data;
};

export const loginUser = async ({ username, password }) => {
  const { data } = await apiClient.post("/auth/login/", {
    username,
    password,
  });
  return data; // { access, refresh }
};
