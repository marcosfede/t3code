import { createFileRoute } from "@tanstack/react-router";

import { DevinSessionsPage } from "../components/devinSessions/DevinSessionsPage";

export const Route = createFileRoute("/_chat/devin-sessions")({
  component: DevinSessionsPage,
});
