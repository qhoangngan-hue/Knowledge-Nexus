import { useGetMe } from "@workspace/api-client-react";
import Login from "@/pages/login";
import { Loader2 } from "lucide-react";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { data: user, isLoading, isError } = useGetMe({
    query: { retry: false }
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background">
        <Loader2 className="w-12 h-12 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground font-medium animate-pulse">Loading StudyShare...</p>
      </div>
    );
  }

  if (isError || !user) {
    return <Login />;
  }

  return <>{children}</>;
}
