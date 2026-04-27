import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import toast from "react-hot-toast";
import { signupUser } from "@/api/services/auth.service";

export function useSignup() {
  const navigate = useNavigate();

  return useMutation({
    mutationKey: ["auth", "signup"],
    mutationFn: signupUser,

    onSuccess: () => {
      toast.success("Account created! Please login.");
      navigate("/login");
    },

    onError: (error: Error) => {
      toast.error(error.message || "Signup failed. Please try again.");
    },
  });
}
