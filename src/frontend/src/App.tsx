import { Toaster } from "@/components/ui/sonner";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
} from "@tanstack/react-router";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useGetCallerUserProfile } from "./hooks/useQueries";

import AppLayout from "./components/AppLayout";
import LoadingScreen from "./components/LoadingScreen";
import OnboardingModal from "./components/OnboardingModal";
import AchievementsPage from "./pages/AchievementsPage";
import ActivitiesPage from "./pages/ActivitiesPage";
import AdminPage from "./pages/AdminPage";
import DashboardPage from "./pages/DashboardPage";
import LandingPage from "./pages/LandingPage";
import RankingPage from "./pages/RankingPage";
import RewardsPage from "./pages/RewardsPage";

// ─── Root Layout ───────────────────────────────────────────────────────────────

function RootLayout() {
  const { identity } = useInternetIdentity();
  const { data: profile, isLoading, isFetched } = useGetCallerUserProfile();

  const isAuthenticated = !!identity;
  const showOnboarding =
    isAuthenticated && !isLoading && isFetched && profile === null;

  if (isLoading && isAuthenticated) {
    return <LoadingScreen />;
  }

  return (
    <>
      {showOnboarding && <OnboardingModal />}
      <Outlet />
    </>
  );
}

// ─── Route Definitions ────────────────────────────────────────────────────────

const rootRoute = createRootRoute({
  component: RootLayout,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: LandingPage,
});

const authenticatedLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "authenticated",
  component: AppLayout,
});

const dashboardRoute = createRoute({
  getParentRoute: () => authenticatedLayoutRoute,
  path: "/dashboard",
  component: DashboardPage,
});

const activitiesRoute = createRoute({
  getParentRoute: () => authenticatedLayoutRoute,
  path: "/activities",
  component: ActivitiesPage,
});

const rewardsRoute = createRoute({
  getParentRoute: () => authenticatedLayoutRoute,
  path: "/rewards",
  component: RewardsPage,
});

const achievementsRoute = createRoute({
  getParentRoute: () => authenticatedLayoutRoute,
  path: "/achievements",
  component: AchievementsPage,
});

const rankingRoute = createRoute({
  getParentRoute: () => authenticatedLayoutRoute,
  path: "/ranking",
  component: RankingPage,
});

const adminRoute = createRoute({
  getParentRoute: () => authenticatedLayoutRoute,
  path: "/admin",
  component: AdminPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  authenticatedLayoutRoute.addChildren([
    dashboardRoute,
    activitiesRoute,
    rewardsRoute,
    achievementsRoute,
    rankingRoute,
    adminRoute,
  ]),
]);

const router = createRouter({
  routeTree,
  defaultNotFoundComponent: () => (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="font-display text-4xl font-bold mb-4">404</h1>
        <p className="text-muted-foreground">Página não encontrada</p>
      </div>
    </div>
  ),
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

// ─── App ───────────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <>
      <RouterProvider router={router} />
      <Toaster richColors position="top-center" />
    </>
  );
}
