import { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  getCurrentUserProfileService,
  getStoredUserToken,
  removeStoredUserToken,
  setStoredUserToken,
} from "@/services/userAuth.service";

const UserAuthContext = createContext({
  user: null,
  isLoggedIn: false,
  loading: true,
  login: () => {},
  logout: () => {},
  isSignInModalOpen: false,
  openSignInModal: () => {},
  closeSignInModal: () => {},
  signInModalOptions: {},
});

export const UserAuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const checkAuth = useCallback(async () => {
    const token = getStoredUserToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const userData = await getCurrentUserProfileService();
      setUser(userData);
    } catch {
      setUser(null);
      removeStoredUserToken();
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = useCallback((token, userData) => {
    setStoredUserToken(token);
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    removeStoredUserToken();
    setUser(null);
  }, []);

  const openSignInModal = useCallback(
    (options = {}) => {
      if (location.pathname === "/login") return;
      const currentPath = `${location.pathname}${location.search}`;
      const query =
        currentPath && currentPath !== "/"
          ? `?redirect=${encodeURIComponent(currentPath)}`
          : "";
      navigate(`/login${query}`, {
        state: {
          title: options?.title,
          subtitle: options?.subtitle || options?.message,
          from: currentPath,
        },
      });
    },
    [location.pathname, location.search, navigate],
  );

  const closeSignInModal = useCallback(() => {}, []);

  const openProfileModal = useCallback(() => {
    setIsProfileModalOpen(true);
  }, []);

  const closeProfileModal = useCallback(() => {
    setIsProfileModalOpen(false);
  }, []);

  const updateUser = useCallback((updatedFields) => {
    setUser((prev) => (prev ? { ...prev, ...updatedFields } : null));
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoggedIn: Boolean(user),
      loading,
      login,
      logout,
      checkAuth,
      isSignInModalOpen: false,
      openSignInModal,
      closeSignInModal,
      signInModalOptions: {},
      isProfileModalOpen,
      openProfileModal,
      closeProfileModal,
      updateUser,
    }),
    [
      user,
      loading,
      login,
      logout,
      checkAuth,
      openSignInModal,
      closeSignInModal,
      isProfileModalOpen,
      openProfileModal,
      closeProfileModal,
      updateUser,
    ],
  );

  return (
    <UserAuthContext.Provider value={value}>
      {children}
    </UserAuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useUserAuth = () => useContext(UserAuthContext);
