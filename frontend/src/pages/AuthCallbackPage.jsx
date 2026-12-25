import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useUserAuth } from "@/context/UserAuthContext";
import { getCurrentUserProfileService } from "@/services/userAuth.service";
import LoadingState from "@/components/ui/LoadingState";
import ErrorState from "@/components/ui/ErrorState";
import SeoHead from "@/components/seo/SeoHead";

const consumeSafeReturnUrl = () => {
  const rawReturnUrl = sessionStorage.getItem("auth_return_url") || "/";
  sessionStorage.removeItem("auth_return_url");
  return rawReturnUrl.startsWith("/") &&
    !rawReturnUrl.startsWith("//") &&
    !rawReturnUrl.startsWith("/auth")
    ? rawReturnUrl
    : "/";
};

const getCallbackParamError = (errorParam, token) => {
  if (errorParam === "access_denied") {
    return "Google sign-in was canceled.";
  }
  if (errorParam === "invalid_state") {
    return "Authentication session expired or invalid. Please try signing in again.";
  }
  if (errorParam) {
    return "Google authentication failed. Please try again.";
  }
  if (!token) {
    return "No authentication token received.";
  }
  return "";
};

const AuthCallbackPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useUserAuth();
  const [asyncError, setAsyncError] = useState("");

  const token = searchParams.get("token");
  const errorParam = searchParams.get("error");
  const paramError = getCallbackParamError(errorParam, token);
  const error = paramError || asyncError;

  useEffect(() => {
    if (paramError || !token) {
      return;
    }

    // Verify token and fetch profile
    let active = true;
    (async () => {
      try {
        localStorage.setItem("portfolio_user_token", token);
        const user = await getCurrentUserProfileService();
        if (!active) return;

        if (user) {
          login(token, user);
          navigate(consumeSafeReturnUrl(), { replace: true });
        } else {
          setAsyncError("Failed to fetch user profile.");
        }
      } catch {
        if (active) {
          setAsyncError("Sign-in verification failed.");
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [paramError, token, login, navigate]);

  const handleRetry = () => {
    navigate(consumeSafeReturnUrl(), { replace: true });
  };

  return (
    <section className="section-wrap pt-20 pb-20">
      <SeoHead
        title="Authentication Callback | Nikhil Agrahari"
        noTitleSuffix
        description="Completing user sign-in session."
        pathname="/auth/callback"
        robots="noindex, nofollow"
      />
      {error ? (
        <ErrorState
          message={error}
          onRetry={handleRetry}
        />
      ) : (
        <LoadingState message="Completing Google Sign-In..." cards={1} />
      )}
    </section>
  );
};

export default AuthCallbackPage;
