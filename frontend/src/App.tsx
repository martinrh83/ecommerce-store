import { Routes, Route } from "react-router";
import { useEffect } from "react";
import Homepage from "./pages/Homepage";
import SignUpPage from "./pages/SignUpPage";
import LoginPage from "./pages/LoginPage";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import { useAuthStore } from "./store/authStore";
import { refreshAccessToken } from "./api/services/auth.service";
import { setAccessToken, getAccessToken } from "./api/token-manager";
import { handleGlobalApiError } from "./lib/error-handler";

const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => {
      if (query.state.data !== undefined) {
        handleGlobalApiError(error, {
          fallbackMessage: "Failed to refresh data.",
        });
      }
    },
  }),
  mutationCache: new MutationCache({
    onError: (error, _variables, _context, mutation) => {
      if (mutation.options.onError) {
        return;
      }

      handleGlobalApiError(error);
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});

function App() {
  const user = useAuthStore((state) => state.user);

  // On mount ONLY: If user exists but no token in memory, refresh from cookie
  useEffect(() => {
    const token = getAccessToken();

    // Only refresh if user exists BUT no token in memory (page refresh scenario)
    if (user && !token) {
      refreshAccessToken()
        .then((data) => setAccessToken(data.accessToken))
        .catch(() => {
          // Refresh failed, clear user
          useAuthStore.getState().clearUser();
        });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <QueryClientProvider client={queryClient}>
        <Routes>
          {/* Public routes */}
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Protected routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Homepage />} />
            {/* Add more protected routes here */}
          </Route>
        </Routes>
        <ReactQueryDevtools initialIsOpen={false} />
        <Toaster position="top-right" />
      </QueryClientProvider>
    </div>
  );
}

export default App;
