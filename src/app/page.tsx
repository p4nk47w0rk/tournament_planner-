import { getSession } from "@/lib/supabase/server";
import LandingPage from "./_landing-page";
import Dashboard from "./_dashboard";

export default async function HomePage() {
  const session = await getSession();
  const isAuthenticated = !!session;

  if (isAuthenticated) {
    return <Dashboard />;
  }

  return <LandingPage />;
}
