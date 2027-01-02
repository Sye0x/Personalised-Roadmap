import { createContext, useContext } from "react";
export const RouteViewContext = createContext(null);
export function RouteView() {
  return useContext(RouteViewContext);
}
