import { useEffect, type ReactNode } from "react";
import { Loader2, AlertCircle } from "lucide-react";
import { useTasksQuery } from "@/hooks/useTasks";
import { isApiConfigured } from "@/services/taskService";
import { Button } from "@/components/ui/button";

/**
 * Fetches tasks from the API on mount and renders children once data is loaded.
 * Shows a clear configuration error if VITE_API_URL is missing.
 */
export function TaskBootstrap({ children }: { children: ReactNode }) {
  const { isLoading, error, refetch, isFetched } = useTasksQuery();

  // Re-fetch on first mount even if cached
  useEffect(() => {
    refetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!isApiConfigured) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <div className="max-w-lg rounded-lg border border-destructive/30 bg-destructive/5 p-6 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-destructive" />
          <h2 className="mt-3 text-lg font-semibold">Backend not configured</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Set <code className="rounded bg-muted px-1.5 py-0.5">VITE_API_URL</code> in a{" "}
            <code className="rounded bg-muted px-1.5 py-0.5">.env</code> at the project root, e.g.
            <br />
            <code className="mt-2 inline-block rounded bg-muted px-2 py-1">
              VITE_API_URL=http://localhost:8000
            </code>
            <br />
            then restart the dev server.
          </p>
        </div>
      </div>
    );
  }

  if (isLoading && !isFetched) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <div className="max-w-lg rounded-lg border border-destructive/30 bg-destructive/5 p-6 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-destructive" />
          <h2 className="mt-3 text-lg font-semibold">Couldn't reach the API</h2>
          <p className="mt-2 break-words text-sm text-muted-foreground">
            {(error as Error).message}
          </p>
          <Button className="mt-4" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
