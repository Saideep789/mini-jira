import { create } from "zustand";
import { getCurrentUser } from "@/lib/api";

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
}

type UserState = {
  user: CurrentUser | null;
  loadCurrentUser: () => Promise<void>;
  setUserFromLogin: (user: CurrentUser) => void;
  clearUser: () => void;
};

export const useUserStore = create<UserState>((set) => ({
  user: null,

  loadCurrentUser: async () => {
    try {
      const user = await getCurrentUser();
      set({ user });
    } catch {
      // token may be invalid or expired — do nothing, auth guard handles redirect
      set({ user: null });
    }
  },

  setUserFromLogin: (user) => {
    set({ user });
  },

  clearUser: () => {
    set({ user: null });
  },
}));
