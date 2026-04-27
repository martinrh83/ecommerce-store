import { Button } from "@/components/ui/button";
import { useLogout } from "@/features/auth/hooks/useLogout";
import { useUser } from "@/store/authStore";

const Homepage = () => {
  const user = useUser();
  const { mutate: logout, isPending } = useLogout();

  if (!user) return <div>Loading...</div>;
  return (
    <>
      <div>Welcome , {user.name}</div>
      <Button onClick={() => logout()} disabled={isPending}>
        {isPending ? "Logging out..." : "Logout"}
      </Button>
    </>
  );
};

export default Homepage;
