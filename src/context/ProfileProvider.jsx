// // // src/context/ProfileProvider.jsx
// // import { useState, useEffect, useCallback, useContext } from "react";
// // import { profileService } from "../api"; // adjust path
// // import { ProfileContext } from "./ProfileContext"; // import from new file
// // import useSmartFetch from "../hooks/useSmartFetch";
// // import { SmartCacheContext } from "./SmartCacheContext";

// // export default function ProfileProvider({ children }) {
// //   const [profile, setProfile] = useState(null);
// //   const [loading, setLoading] = useState(false);
// //   const [error, setError] = useState(null);
// //   const smartCache = useContext(SmartCacheContext);

// //   const hasToken = () => !!localStorage.getItem("token");

// //   const fetchProfile = useCallback(async () => {
// //     if (!hasToken()) return null;
// //     const data = await profileService.getProfile();
// //     return data || null;
// //   }, []);

// //   const {
// //     data: cachedProfile,
// //     loading: profileLoading,
// //     refreshing,
// //     error: profileError,
// //     refetch,
// //   } = useSmartFetch({
// //     pageKey: "profile",
// //     fetcher: fetchProfile,
// //     idKey: "id",
// //     enabled: hasToken(),
// //     showBackgroundError: true,
// //   });

// //   useEffect(() => {
// //     if (!hasToken()) {
// //       setProfile(null);
// //       setError(null);
// //       setLoading(false);
// //       return;
// //     }
// //     setProfile(cachedProfile || null);
// //     setLoading(profileLoading);
// //     setError(profileError || null);
// //   }, [cachedProfile, profileLoading, profileError]);

// //   useEffect(() => {
// //     const handleStorage = (e) => {
// //       if (e.key === "token") {
// //         refetch();
// //       }
// //     };

// //     window.addEventListener("storage", handleStorage);
// //     return () => window.removeEventListener("storage", handleStorage);
// //   }, [fetchProfile,refetch]);

// //   const refreshProfile = useCallback(() => {
// //     refetch();
// //   }, [refetch]);

// //   const updateProfileImage = useCallback(
// //     (image) => {
// //       if (!image) return;
// //       setProfile((prev) => (prev ? { ...prev, image } : prev));
// //       if (smartCache?.setCacheEntry) {
// //         smartCache.setCacheEntry("profile", (prevEntry) => {
// //           if (!prevEntry?.data) return prevEntry;
// //           return {
// //             ...prevEntry,
// //             data: { ...prevEntry.data, image },
// //           };
// //         });
// //       }
// //     },
// //     [smartCache],
// //   );

// //   const updateCompanyLogo = useCallback(
// //     (companyLogo) => {
// //       if (!companyLogo) return;
// //       setProfile((prev) => (prev ? { ...prev, companyLogo } : prev));
// //       if (smartCache?.setCacheEntry) {
// //         smartCache.setCacheEntry("profile", (prevEntry) => {
// //           if (!prevEntry?.data) return prevEntry;
// //           return {
// //             ...prevEntry,
// //             data: { ...prevEntry.data, companyLogo },
// //           };
// //         });
// //       }
// //     },
// //     [smartCache],
// //   );

// //   const value = {
// //     profile,
// //     loading,
// //     error,
// //     refreshProfile,
// //     refreshing,
// //     updateProfileImage,
// //     updateCompanyLogo,
// //   };

// //   return (
// //     <ProfileContext.Provider value={value}>
// //       {children}
// //     </ProfileContext.Provider>
// //   );
// // }


// // src/context/ProfileProvider.jsx
// import { useState, useEffect, useCallback, useContext } from "react";
// import { profileService } from "../api"; // adjust path
// import { ProfileContext } from "./ProfileContext"; // import from new file
// import useSmartFetch from "../hooks/useSmartFetch";
// import { SmartCacheContext } from "./SmartCacheContext";

// export default function ProfileProvider({ children }) {
//   const [profile, setProfile] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(null);
//   const smartCache = useContext(SmartCacheContext);

//   const hasToken = () => !!localStorage.getItem("token");

//   const fetchProfile = useCallback(async () => {
//     if (!hasToken()) return null;
//     const data = await profileService.getProfile();
//     return data || null;
//   }, []);

//   const {
//     data: cachedProfile,
//     loading: profileLoading,
//     refreshing,
//     error: profileError,
//     refetch,
//   } = useSmartFetch({
//     pageKey: "profile",
//     fetcher: fetchProfile,
//     idKey: "id",
//     enabled: hasToken(),
//     showBackgroundError: true,
//   });

//   useEffect(() => {
//     if (!hasToken()) {
//       setProfile(null);
//       setError(null);
//       setLoading(false);
//       return;
//     }
//     setProfile(cachedProfile || null);
//     setLoading(profileLoading);
//     setError(profileError || null);
//   }, [cachedProfile, profileLoading, profileError]);

//   useEffect(() => {
//     const handleStorage = (e) => {
//       if (e.key === "token") {
//         refetch();
//       }
//     };

//     window.addEventListener("storage", handleStorage);
//     return () => window.removeEventListener("storage", handleStorage);
//   }, [fetchProfile, refetch]);

//   const clearProfileCache = useCallback(() => {
//     if (smartCache?.clearCache) {
//       smartCache.clearCache("profile");
//     }
//     setProfile(null);
//     setError(null);
//   }, [smartCache]);

//   const refreshProfile = useCallback(() => {
//     refetch();
//   }, [refetch]);

//   const updateProfileImage = useCallback(
//     (image) => {
//       if (!image) return;
//       setProfile((prev) => (prev ? { ...prev, image } : prev));
//       if (smartCache?.setCacheEntry) {
//         smartCache.setCacheEntry("profile", (prevEntry) => {
//           if (!prevEntry?.data) return prevEntry;
//           return {
//             ...prevEntry,
//             data: { ...prevEntry.data, image },
//           };
//         });
//       }
//     },
//     [smartCache],
//   );

//   const updateCompanyLogo = useCallback(
//     (companyLogo) => {
//       if (!companyLogo) return;
//       setProfile((prev) => (prev ? { ...prev, companyLogo } : prev));
//       if (smartCache?.setCacheEntry) {
//         smartCache.setCacheEntry("profile", (prevEntry) => {
//           if (!prevEntry?.data) return prevEntry;
//           return {
//             ...prevEntry,
//             data: { ...prevEntry.data, companyLogo },
//           };
//         });
//       }
//     },
//     [smartCache],
//   );

//   const value = {
//     profile,
//     loading,
//     error,
//     refreshProfile,
//     clearProfileCache,
//     refreshing,
//     updateProfileImage,
//     updateCompanyLogo,
//   };

//   return (
//     <ProfileContext.Provider value={value}>
//       {children}
//     </ProfileContext.Provider>
//   );
// }


// src/context/ProfileProvider.jsx
import { useState, useEffect, useCallback, useContext } from "react";
import { profileService } from "../api"; // adjust path
import { ProfileContext } from "./ProfileContext"; // import from new file
import useSmartFetch from "../hooks/useSmartFetch";
import { SmartCacheContext } from "./SmartCacheContext";

export default function ProfileProvider({ children }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const smartCache = useContext(SmartCacheContext);

  const hasToken = () => !!localStorage.getItem("token");

  const fetchProfile = useCallback(async () => {
    if (!hasToken()) return null;
    const data = await profileService.getProfile();
    return data || null;
  }, []);

  const {
    data: cachedProfile,
    loading: profileLoading,
    refreshing,
    error: profileError,
    refetch,
  } = useSmartFetch({
    pageKey: "profile",
    fetcher: fetchProfile,
    idKey: "id",
    enabled: hasToken(),
    showBackgroundError: true,
  });

  useEffect(() => {
    if (!hasToken()) {
      setProfile(null);
      setError(null);
      setLoading(false);
      return;
    }
    setProfile(cachedProfile || null);
    setLoading(profileLoading);
    setError(profileError || null);
  }, [cachedProfile, profileLoading, profileError]);

  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === "token") {
        refetch();
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [fetchProfile, refetch]);

  const clearProfileCache = useCallback(() => {
    if (smartCache?.clearCache) {
      // Clear all cached data (profile, chat.list, etc.) for clean login
      smartCache.clearCache();
    }
    setProfile(null);
    setError(null);
  }, [smartCache]);

  const refreshProfile = useCallback(() => {
    refetch();
  }, [refetch]);

  const updateProfileImage = useCallback(
    (image) => {
      if (!image) return;
      setProfile((prev) => (prev ? { ...prev, image } : prev));
      if (smartCache?.setCacheEntry) {
        smartCache.setCacheEntry("profile", (prevEntry) => {
          if (!prevEntry?.data) return prevEntry;
          return {
            ...prevEntry,
            data: { ...prevEntry.data, image },
          };
        });
      }
    },
    [smartCache],
  );

  const updateCompanyLogo = useCallback(
    (companyLogo) => {
      if (!companyLogo) return;
      setProfile((prev) => (prev ? { ...prev, companyLogo } : prev));
      if (smartCache?.setCacheEntry) {
        smartCache.setCacheEntry("profile", (prevEntry) => {
          if (!prevEntry?.data) return prevEntry;
          return {
            ...prevEntry,
            data: { ...prevEntry.data, companyLogo },
          };
        });
      }
    },
    [smartCache],
  );

  const value = {
    profile,
    loading,
    error,
    refreshProfile,
    clearProfileCache,
    refreshing,
    updateProfileImage,
    updateCompanyLogo,
  };

  return (
    <ProfileContext.Provider value={value}>
      {children}
    </ProfileContext.Provider>
  );
}
