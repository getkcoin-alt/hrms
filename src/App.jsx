// App.jsx
import { useEffect, useState } from "react";
import {useAuth} from "./hooks/useAuth";
import MainLayout from "./components/layout/MainLayout";
import AppRoutes from "./routes/AppRoutes";
import AuthLayout from "./components/layout/AuthLayout";
import AuthRoutes from "./routes/AuthRoutes";
import SessionExpiredDialog from "./components/ui/components/dialog/SessionExpiredDialog";
import LogoutDialog from "./components/ui/components/dialog/LogoutDialog";
import { installBlockNumberInputExponent } from "./utils/numberInputGuards";

export default function App() {
  const { isAuthenticated, isLoggingOut, logout } = useAuth();
  const [showSessionExpired, setShowSessionExpired] = useState(false);

  useEffect(() => {
    const handleSessionExpired = () => {
      setShowSessionExpired(true);
    };

    window.addEventListener("session-expired", handleSessionExpired);
    return () => {
      window.removeEventListener("session-expired", handleSessionExpired);
    };
  }, []);

  useEffect(() => installBlockNumberInputExponent(), []);

  const handleSessionLogout = () => {
    setShowSessionExpired(false);
    logout();           // ← reuse same logout
  };

  return (
    <>
      {isAuthenticated ? (
        <MainLayout>
          <AppRoutes />
          <SessionExpiredDialog
            open={showSessionExpired}
            onClose={handleSessionLogout}
          />
          <LogoutDialog open={isLoggingOut} />
        </MainLayout>
      ) : (
        <AuthLayout>
          <AuthRoutes />
        </AuthLayout>
      )}
    </>
  );
}
