import { loginUser } from "@/api/services/auth.service";
import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useNavigate } from "react-router";
import { setAccessToken } from "@/api/token-manager";
import { useSetUser } from "@/store/authStore";

export const useLogin = () => {
  const navigate = useNavigate();
  const setUser = useSetUser();

  return useMutation({
    mutationKey: ["auth", "login"],
    mutationFn: loginUser,
    onSuccess: (data) => {
      // Store token in memory
      setAccessToken(data.accessToken);
      
      // Store user in Zustand (persisted to localStorage)
      setUser(data.user);
      
      toast.success("Welcome back!");
      navigate("/");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Invalid email or password");
    },
  });
};
