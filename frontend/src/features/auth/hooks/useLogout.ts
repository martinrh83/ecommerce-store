import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import toast from "react-hot-toast";
import { logoutUser } from "@/api/services/auth.service";
import { clearAccessToken } from "@/api/token-manager";
import { useClearUser } from "@/store/authStore";

export const useLogout = () => {
  const navigate = useNavigate();
  const clearUser = useClearUser();

  return useMutation({
    mutationKey: ["auth", "logout"],
    mutationFn: logoutUser,
    onSuccess: () => {
      // Clear token from memory
      clearAccessToken();
      
      // Clear user from Zustand
      clearUser();
      
      toast.success("Logged out successfully");
      navigate("/login");
    },
    onError: () => {
      // Logout locally even if API fails
      clearAccessToken();
      clearUser();
      navigate("/login");
    },
  });
};
