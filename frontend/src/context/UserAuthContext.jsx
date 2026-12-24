import { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { isUnauthorizedError } from "@/services/api";
import { CACHE_KEYS, readCache, removeCache, writeCache } from "@/utils/clientCache";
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

const readInitialUser = () => {
  const token = getStoredUserToken();
  if (!token) return null;
  return readCache(CACHE_KEYS.USER_PROFILE)?.data || null;
};

export const UserAuthProvider = ({ children }) => {
  const [user, setUser] = useState(readInitialUser);
  const [loading, setLoading] = useState(() => Boolean(getStoredUserToken()) && !readInitialUser());
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const checkAuth = useCallback(async () => {
    const token = getStoredUserToken();
    if (!token) {
      setUser(null);
      removeCache(CACHE_KEYS.USER_PROFILE);
      setLoading(false);
      return;
    }

    try {
      const userData = await getCurrentUserProfileService();
      setUser(userData);
      writeCache(CACHE_KEYS.USER_PROFILE, userData);
    } catch (error) {
      // Only clear credentials on real 401/403; retain cached profile across offline/timeout drops
      if (isUnauthorizedError(error)) {
        setUser(null);
        removeStoredUserToken();
        removeCache(CACHE_KEYS.USER_PROFILE);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
    const handleOnline = () => {
      if (getStoredUserToken()) {
        checkAuth();
      }
    };
    window.addEventListener("online", handleOnline);
    return () => window.removeEventListener("online", handleOnline);
  }, [checkAuth]);

  const login = useCallback((token, userData) => {
    setStoredUserToken(token);
    setUser(userData);
    if (userData) {
      writeCache(CACHE_KEYS.USER_PROFILE, userData);
    }
  }, []);

  const logout = useCallback(() => {
    removeStoredUserToken();
    removeCache(CACHE_KEYS.USER_PROFILE);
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
    setUser((prev) => {
      if (!prev) return null;
      const next = { ...prev, ...updatedFields };
      writeCache(CACHE_KEYS.USER_PROFILE, next);
      return next;
    });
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
