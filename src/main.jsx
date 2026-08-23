import "./api/installStandaloneAxios";
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { AppThemeProvider } from "./theme/ThemeContext.jsx";
import App from "./App.jsx";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import annotationPlugin from "chartjs-plugin-annotation";

// Global Components
import { ToastProvider } from "./context/ToastContext";
import { UiProvider } from "./context/UiContext";
import GlobalToast from "./components/common/GlobalToast";
import GlobalErrorBoundary from "./components/common/GlobalErrorBoundary.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import ProfileProvider from "./context/ProfileProvider.jsx";
import SmartCacheProvider from "./context/SmartCacheProvider.jsx";
import SubscriptionProvider from "./context/SubscriptionProvider.jsx";
import { PeopleOSProvider } from "./features/peopleos/context/PeopleOSContext.jsx";


// Chart.js setup (tumhara existing code)
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  annotationPlugin,
);

ReactDOM.createRoot(document.getElementById("root")).render(
  <GlobalErrorBoundary>
    <AppThemeProvider>
      <BrowserRouter>
        <UiProvider>
          <ToastProvider>
            <AuthProvider>
              <SmartCacheProvider>
                <ProfileProvider>
                  <SubscriptionProvider>
                    <PeopleOSProvider>
                      <GlobalToast />
                      <App />
                    </PeopleOSProvider>
                  </SubscriptionProvider>
                </ProfileProvider>
              </SmartCacheProvider>
            </AuthProvider>
          </ToastProvider>
        </UiProvider>
      </BrowserRouter>
    </AppThemeProvider>
  </GlobalErrorBoundary>,
);
