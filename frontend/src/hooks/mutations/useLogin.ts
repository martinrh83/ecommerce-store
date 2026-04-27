import { loginUser } from "@/api/services/auth.service";
import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useNavigate } from "react-router";

export const useLogin = () => {
  const navigate = useNavigate();
  return useMutation({
    mutationKey: ["login"],
    mutationFn: loginUser,
    onSuccess: (data) => {
      console.log("Login successful:", data);
      navigate("/");
    },
    onError: (error: Error) => {
      // Show error toast with backend message
      toast.error(error.message || "Login failed. Please try again.");
    },
  });
};
