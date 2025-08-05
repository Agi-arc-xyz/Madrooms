require("dotenv").config();
("use strict");

import { serve } from "@hono/node-server";
import { Hono } from "hono";
import crons from "./configs/cron-jobs";
import { connectDB } from "./configs/database";
import { initializeSocket } from "./configs/socket";
import { routers } from "./utils/routers";
import { cors } from "hono/cors";
import OpenAI from "openai";
import Anthropic from '@anthropic-ai/sdk'; 

const app = new Hono();
app.use(cors());

export const openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY!,
});
export const claudeClient = new Anthropic({
    apiKey: process.env.CLAUDE_API_KEY,
});
export const xai = new OpenAI({
  baseURL: "https://api.x.ai/v1",
  apiKey: process.env.XAI_API_KEY!,
});
const port = process.env.PORT || 8080;

const server = serve({
  fetch: app.fetch,
  port: Number(port),
});

console.log(`Server is running on port ${port}`);

connectDB();
crons.initializeCronJobs();
initializeSocket(server);

export const API_KEY = process.env.API_KEY!
export const API_KET_SECRET = process.env.API_KET_SECRET!
export const ACCESS_TOKEN = process.env.ACCESS_TOKEN!
export const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET!
export const CLIENT_URL = process.env.CLIENT_URL!


routers.forEach((router) => {
  app.route("/", router);
});
