// // src/hooks/useGeolocation.js
// import { useState } from "react";

// const useGeolocation = () => {
//   const [location, setLocation] = useState({ latitude: null, longitude: null });
//   const [error, setError] = useState(null);
//   const [loading, setLoading] = useState(false);

//   const getLocation = () => {
//     return new Promise((resolve, reject) => {
//       setLoading(true);
//       if (!navigator.geolocation) {
//         setError("Geolocation is not supported by this browser.");
//         reject(new Error("Geolocation not supported"));
//         return;
//       }

//       navigator.geolocation.getCurrentPosition(
//         (position) => {
//           const lat = position.coords.latitude;
//           const lng = position.coords.longitude;
//           setLocation({ latitude: lat, longitude: lng });
//           setLoading(false);
//           resolve({ latitude: lat, longitude: lng });
//         },
//         // (err) => {
//         //   setError(err.message);
//         //   setLoading(false);
//         //   reject(err);
//         // },
//         (err) => {
//           console.error("========= GEOLOCATION ERROR =========");
//           console.error("Error Object:", err);
//           console.error("Error Code:", err.code);
//           console.error("Error Message:", err.message);
//           console.error("=====================================");

//           setError(err.message);
//           setLoading(false);
//           reject(err);
//         },
//         // { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
//         {
//           enableHighAccuracy: false,
//           timeout: 20000,
//           maximumAge: 300000,
//         }
//       );
//     });
//   };

//   return { location, getLocation, error, loading };
// };

// export default useGeolocation;



// src/hooks/useGeolocation.js
import { useState } from "react";

const useGeolocation = () => {
  const [location, setLocation] = useState({ latitude: null, longitude: null });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const getLocationOnce = (timeoutMs = 10000) => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve({ latitude: 0, longitude: 0, locationStatus: "failed", locationError: "Geolocation not supported" });
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            locationStatus: "success",
            locationError: "",
          });
        },
        (err) => {
          resolve({
            latitude: 0,
            longitude: 0,
            locationStatus: "failed",
            locationError: err.message || "Location unavailable",
          });
        },
        { enableHighAccuracy: true, timeout: timeoutMs, maximumAge: 60000 }
      );
    });
  };

  const getLocation = async () => {
    setLoading(true);
    setError(null);

    // First attempt — 10s timeout
    const first = await getLocationOnce(10000);
    if (first.locationStatus === "success") {
      setLocation({ latitude: first.latitude, longitude: first.longitude });
      setLoading(false);
      return first;
    }

    // Retry once — 5s timeout
    const retry = await getLocationOnce(5000);
    setLocation({ latitude: retry.latitude, longitude: retry.longitude });
    if (retry.locationStatus !== "success") {
      setError(retry.locationError);
    }
    setLoading(false);
    return retry;
  };

  return { location, getLocation, error, loading };
};

export default useGeolocation;
