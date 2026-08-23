// AuthProvider.tsx  (or wherever it lives)
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "./AuthContext.types";
// import { useProfile } from "./useProfile";

export const AuthProvider = ({ children }) => {
  const navigate = useNavigate();

  // Helper to get fresh value from storage
  const getStoredToken = () => localStorage.getItem("token");
  const getStoredRole = () => localStorage.getItem("role");

  const [token, setToken] = useState(getStoredToken);
  const [role, setRole] = useState(getStoredRole);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  // const { refreshProfile } = useProfile();
  const isAuthenticated = !!token;

  const login = (newToken, userRole) => {
    localStorage.setItem("token", newToken);
    localStorage.setItem("role", userRole);

    setToken(newToken);
    setRole(userRole);
  };

  const logout = () => {
    setIsLoggingOut(true);

    setTimeout(() => {
      localStorage.removeItem("token");   // Better: remove only auth keys instead of clear()
      localStorage.removeItem("role");

      setToken(null);
      setRole(null);
      setIsLoggingOut(false);

      navigate("/login", { replace: true });
    }, 1400);
  };

  // IMPORTANT: Listen for storage changes (multi-tab support)
  // But also force re-check after logout/login cycle
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === "token") setToken(e.newValue);
      if (e.key === "role") setRole(e.newValue);
    };

    window.addEventListener("storage", handleStorageChange);

    // Optional: poll/fallback check after logout (helps in some SPA stuck cases)
    // const checkAuth = () => {
    //   const freshToken = getStoredToken();
    //   if (freshToken !== token) {
    //     setToken(freshToken);
    //   }
    // };

    // You can call checkAuth() after logout completes if needed

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, [token]);  // depend on token to avoid stale closures


  return (
    <AuthContext.Provider
      value={{
        token,
        role,
        isAuthenticated,
        isLoggingOut,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};










// import { useEffect, useState } from "react";
// import { AuthContext } from "./AuthContext.types";
// import { useNavigate } from "react-router";

// export const AuthProvider = ({ children }) => {
//     const navigate = useNavigate();
//   const [token, setToken] = useState(() => localStorage.getItem("token"));
//   const [role, setRole] = useState(() => localStorage.getItem("role"));

//   const login = (newToken, userRole) => {
//     localStorage.setItem("token", newToken);
//     localStorage.setItem("role", userRole);

//     setToken(newToken);
//     setRole(userRole);
//   };

//   const logout = () => {
//     navigate('/login')
//     setTimeout(() => {
//       localStorage.clear();
//       setToken(null);
//       setRole(null);
//     }, 300);

//   };

//   useEffect(() => {
//     const handleStorage = (event) => {
//       if (event.key === "token") setToken(event.newValue);
//       if (event.key === "role") setRole(event.newValue);
//     };

//     window.addEventListener("storage", handleStorage);
//     return () => window.removeEventListener("storage", handleStorage);
//   }, []);

//   const isAuthenticated = !!token;

//   return (
//     <AuthContext.Provider
//       value={{
//         token,
//         role, // 👈 GLOBAL
//         isAuthenticated,
//         login,
//         logout,
//       }}
//     >
//       {children}
//     </AuthContext.Provider>
//   );
// };
