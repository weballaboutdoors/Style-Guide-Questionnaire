"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

interface HeaderActionsContext {
  actions: ReactNode;
  setActions: (node: ReactNode) => void;
}

const Ctx = createContext<HeaderActionsContext>({
  actions: null,
  setActions: () => {},
});

/** Wraps the app so any page can inject buttons into the top nav bar. */
export function HeaderActionsProvider({ children }: { children: ReactNode }) {
  const [actions, setActions] = useState<ReactNode>(null);
  return <Ctx.Provider value={{ actions, setActions }}>{children}</Ctx.Provider>;
}

/** Rendered inside the nav — shows whatever the current page registered. */
export function HeaderActionsSlot() {
  const { actions } = useContext(Ctx);
  if (!actions) return null;
  return <div className="flex items-center gap-2">{actions}</div>;
}

/** Page hook: register (and auto-clear) action buttons in the nav. */
export function useHeaderActions() {
  return useContext(Ctx).setActions;
}
