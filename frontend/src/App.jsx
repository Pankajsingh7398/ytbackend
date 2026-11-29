import React, { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useAuthStore } from "./store/authStore";

// Components & Pages
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Home from "./pages/Home";
import Watch from "./pages/Watch";
import Shorts from "./pages/Shorts";
import Upload from "./pages/Upload";
import AuthPage from "./pages/AuthPage";
import CreatorStudio from "./pages/CreatorStudio";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export default function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <div className="min-h-screen bg-background text-white flex flex-col">
          {/* Global Navbar */}
          <Navbar onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)} />

          <div className="flex flex-1">
            {/* Collapsible Sidebar */}
            <Sidebar isCollapsed={sidebarCollapsed} />

            {/* Main Application Router View */}
            <main
              className={`flex-1 p-4 lg:p-8 transition-all duration-300 ${
                sidebarCollapsed ? "ml-16" : "ml-60"
              }`}
            >
              <div className="max-w-7xl mx-auto">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/shorts" element={<Shorts />} />
                  <Route path="/watch/:videoId" element={<Watch />} />
                  <Route path="/upload" element={<Upload />} />
                  <Route path="/login" element={<AuthPage isLogin={true} />} />
                  <Route path="/signup" element={<AuthPage isLogin={false} />} />
                  <Route path="/studio" element={<CreatorStudio />} />
                  <Route path="/monetization" element={<CreatorStudio />} />

                  {/* Fallback route */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </div>
            </main>
          </div>
        </div>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
