import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import toast from "react-hot-toast";
import { signupUser } from "@/api/services/auth.service";

export function useSignup() {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: signupUser,

    onSuccess: (data) => {
      // Show success toast
      toast.success("Account created successfully! Welcome!");

      // Redirect to homepage
      navigate("/login");

      // Optional: Log for debugging
      console.log("User created:", data.user);
    },

    onError: (error: Error) => {
      // Show error toast with backend message
      toast.error(error.message || "Signup failed. Please try again.");
    },
  });
}
