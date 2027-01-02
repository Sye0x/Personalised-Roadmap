import React from "react";
import {
  createRootRoute,
  createRoute,
  createRouter,
  createHashHistory,
  Outlet,
  useRouterState,
} from "@tanstack/react-router";
import { usePreferences } from "./components/Preferences.jsx";
import { RouteView } from "./routeView.jsx";
import { paths } from "./routePaths.js";
import AccountGate from "./features/account/AccountGate.jsx";
function Layout() {
  const media = usePreferences();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <>
      {media.audio}
      <AccountGate media={media} page={Math.max(0, paths.indexOf(pathname))} />
    </>
  );
}
const root = createRootRoute({
  component: Layout,
  notFoundComponent: () => (
    <div className="p-6">
      <a href="#/">Return to overview</a>
    </div>
  ),
});
const routes = paths.map((path) =>
  createRoute({ getParentRoute: () => root, path, component: RouteView }),
);
export const router = createRouter({
  routeTree: root.addChildren(routes),
  history: createHashHistory(),
});
