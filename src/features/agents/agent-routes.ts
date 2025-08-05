import { Hono } from "hono";
import AgentController from "./agent-controller";

export const agentRouter = new Hono();

agentRouter.get("/conversations", AgentController.getRounds);
agentRouter.get("/conversations/:id", AgentController.getRoundsById);