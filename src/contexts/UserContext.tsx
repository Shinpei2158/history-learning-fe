"use client";

import { createContext, useContext } from "react";

interface User {
  _id?: string;
  fullName?: string;
  email?: string;
  avatar?: {
    _id: string;
    name: string;
  };
  frame?: {
    _id: string;
    name: string;
  };
  point?: number;
  exp?: number;
  role?: string;
}

interface UserContextType {
  user: User | null;
  setUser: (u: User | null) => void;
}

const UserContext = createContext<UserContextType>({
  user: null,
  setUser: () => {},
});

export function useUser() {
  return useContext(UserContext);
}

export default UserContext;
