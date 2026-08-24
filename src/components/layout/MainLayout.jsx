// src/components/layout/MainLayout.jsx
import { Box, useMediaQuery, useTheme } from "@mui/material";
import { useState, useEffect, useRef, useContext } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import BottomNavigation from "../chat/BottomNavigation";
import GlobalChatWidget from "../chat/GlobalChatWidget";
import { BOTTOM_CHAT_NAV_HEIGHT } from "../chat/chatConstants";
import ChatWidgetProvider from "../chat/ChatWidgetProvider";

import { driver } from "driver.js";
import "driver.js/dist/driver.css";

import { getTourSteps } from "../../tour/tourSteps";
// import useAuth from '../../hooks/useAuth';
import { AuthContext } from "../../context/AuthContext.types";
import CommandPalette from "../../features/peopleos/components/CommandPalette";
import ScrizaAIDrawer from "../../features/peopleos/components/ScrizaAIDrawer";

export default function MainLayout({ children }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [open, setOpen] = useState(!isMobile);
  const location = useLocation();
  const navigate = useNavigate();
  // const { user } = useAuth();
  const { role } = useContext(AuthContext);
  const userRole = role || "";
  const showChatNav =
    userRole === "admin" || userRole === "employee" || userRole === "user";

  const isDashboard =
    location.pathname === "/" ||
    location.pathname === "/dashboard" ||
    location.pathname === "/my-work" ||
    location.pathname === "/scriza-ai" ||
    location.pathname === "/apps" ||
    location.pathname === "/country-os" ||
    location.pathname === "/community" ||
    location.pathname === "/insights" ||
    location.pathname === "/workflows" ||
    location.pathname.startsWith("/people/employees/") ||
    location.pathname === "/employees/add";

  const driverRef = useRef(null);
  const hasRunTour = useRef(false);

  useEffect(() => {
    if (isMobile) setOpen(false);
  }, [isMobile]);

  useEffect(() => {
    const hasSeenTour = localStorage.getItem("hrmsTourCompleted");
    if (hasSeenTour || hasRunTour.current) return;

    hasRunTour.current = true;

    // Pehle dashboard pe le jao – tour shuru hone se pehle
    if (location.pathname !== "/dashboard") {
      navigate("/dashboard");
      // Wait for navigation to complete
      const waitForDashboard = setInterval(() => {
        if (location.pathname === "/dashboard") {
          clearInterval(waitForDashboard);
          startTour();
        }
      }, 100);
    } else {
      startTour();
    }

    function startTour() {
      const driverObj = driver({
        showProgress: true,
        showButtons: ["next", "previous", "close"],
        allowClose: true,
        overlayClickBehavior: () => {},
        overlayColor: "var(--color-black-alpha-65)",
        stagePadding: 10,
        popoverOffset: 15,
        smoothScroll: false,

        // Simple text – no arrow in text
        nextBtnText: "Next",
        prevBtnText: "Back",
        doneBtnText: "Done",

        progressText: "Steps {{current}} of {{total}}",

        onPopoverRender: (popover) => {
          if (popover.nextButton) {
            popover.nextButton.style.backgroundColor = "var(--color-primary)";
            popover.nextButton.style.color = "var(--color-surface)";
            popover.nextButton.style.textShadow = "none";
            popover.nextButton.style.border = "none";
            popover.nextButton.style.borderRadius = "8px";
            popover.nextButton.style.padding = "6px 14px"; // Extra space for arrow
            popover.nextButton.style.fontWeight = "600";
            popover.nextButton.style.boxShadow =
              "0 2px 8px var(--color-indigo-alpha-30)";
            popover.nextButton.style.position = "relative";
          }

          if (popover.previousButton) {
            popover.previousButton.style.backgroundColor =
              "var(--color-surface-muted)";
            popover.previousButton.style.color =
              "var(--color-neutral-800-alt2)";
            popover.previousButton.style.border =
              "1px solid var(--color-neutral-100-alt5)";
            popover.previousButton.style.borderRadius = "8px";
            popover.previousButton.style.padding = "6px 14px";
            popover.previousButton.style.position = "relative";
          }

          if (popover.progress) {
            popover.progress.style.color = "var(--color-primary)";
            popover.progress.style.fontWeight = "500";
          }
        },

        onDestroyed: () => {
          localStorage.setItem("hrmsTourCompleted", "true");
        },

        onNextClick: (element, step, options) => {
          setTimeout(() => {
            options.driver.moveNext();
          }, 500);
        },

        onPrevClick: (element, step, options) => {
          setTimeout(() => {
            options.driver.movePrevious();
          }, 300);
        },
      });

      driverRef.current = driverObj;

      const steps = getTourSteps(userRole, isMobile);
      driverObj.setSteps(steps);

      setTimeout(() => {
        driverObj.drive();
      }, 300);
    }
  }, [location.pathname, userRole, navigate, isMobile]);

  const toggleSidebar = () => setOpen((prev) => !prev);

  return (
    <ChatWidgetProvider enabled={showChatNav}>
      <Box
        sx={{
          display: "flex",
          maxHeight: "100vh",
          background:
            "linear-gradient(-25deg, var(--color-indigo-300) 60%, var(--color-indigo-200-alt3) 100%)",
        }}
      >
        <Sidebar open={open} toggleSidebar={toggleSidebar} isMobile={isMobile} />

        <Box sx={{ flexGrow: 1, width: 0, transition: "margin 0.3s ease" }}>
          <Navbar
            toggleSidebar={toggleSidebar}
            sidebarOpen={open}
            isMobile={isMobile}
          />
          <Box
            component="main"
            sx={{
              pt: 12,
              pb: showChatNav ? 10 : 5,
              flexGrow: 1,
              px: { xs: 2, md: 3 },
              backgroundColor: "var(--color-neutral-50-alt5)",
            }}
          >
            {isDashboard ? (
              <Box>{children}</Box>
            ) : (
              <Box
                bgcolor="var(--color-surface)"
                p={3}
                borderRadius={1}
                sx={{ height: "92vh", minHeight: "fit-content" }}
              >
                {children}
              </Box>
            )}
          </Box>

          {showChatNav && (
            <>
              <GlobalChatWidget bottomOffset={BOTTOM_CHAT_NAV_HEIGHT} />
              <BottomNavigation sidebarOpen={open} isMobile={isMobile} />
            </>
          )}
          <CommandPalette />
          <ScrizaAIDrawer />
        </Box>
      </Box>
    </ChatWidgetProvider>
  );
}
