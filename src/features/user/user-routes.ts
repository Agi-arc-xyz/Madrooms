import { Hono } from "hono";
import UserController from "./user-controller";

export const userRouter = new Hono();

userRouter.post("/sign-up", UserController.signUp);
