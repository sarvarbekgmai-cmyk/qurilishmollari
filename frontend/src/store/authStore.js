import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authAPI } from '../api';
import toast from 'react-hot-toast';
import i18n from '../utils/i18n';

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,
      isAuthenticated: false,

      login: async (credentials) => {
        set({ isLoading: true });
        try {
          const { data } = await authAPI.login(credentials);
          set({
            user: data.user,
            token: data.token,
            isAuthenticated: true,
            isLoading: false,
          });
          localStorage.setItem('token', data.token);
          toast.success(i18n.t('auth.loginSuccess'));
          return { success: true };
        } catch (error) {
          set({ isLoading: false });
          const msg = error.response?.data?.message || i18n.t('common.error');
          toast.error(msg);
          return { success: false, error: msg };
        }
      },

      register: async (userData) => {
        set({ isLoading: true });
        try {
          const { data } = await authAPI.register(userData);
          set({
            user: data.user,
            token: data.token,
            isAuthenticated: true,
            isLoading: false,
          });
          localStorage.setItem('token', data.token);
          toast.success(i18n.t('auth.registerSuccess'));
          return { success: true };
        } catch (error) {
          set({ isLoading: false });
          const msg = error.response?.data?.message || i18n.t('common.error');
          toast.error(msg);
          return { success: false, error: msg };
        }
      },

      logout: () => {
        set({ user: null, token: null, isAuthenticated: false });
        localStorage.removeItem('token');
        toast.success(i18n.t('auth.logoutSuccess'));
      },

      updateUser: (userData) => {
        set({ user: { ...get().user, ...userData } });
      },

      fetchMe: async () => {
        try {
          const { data } = await authAPI.getMe();
          set({ user: data.user, isAuthenticated: true });
        } catch {
          set({ user: null, token: null, isAuthenticated: false });
          localStorage.removeItem('token');
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user, token: state.token, isAuthenticated: state.isAuthenticated }),
    }
  )
);

export default useAuthStore;
