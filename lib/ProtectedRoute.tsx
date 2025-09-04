import useAuth from "./useAuth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
    const timer = setTimeout(() => {
      router.push("/Authentication/Login");
    }, 1000); // 1 second delay
    return () => clearTimeout(timer);
  }
  }, [user, loading, router]);

  if (loading) return <div>Loading...</div>;
  if (!user) return <div>Redirecting to login...</div>;

  return <>{children}</>;
}

export default ProtectedRoute;