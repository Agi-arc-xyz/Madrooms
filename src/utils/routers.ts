import { Context, Hono } from "hono";
import { userRouter } from "../features/user/user-routes";
import { ethers, Wallet } from "ethers";
import { HTTPException } from "hono/http-exception";
import { agentRouter } from "../features/agents/agent-routes";

// Add the routers of all features into this array

const rootRouter = new Hono();

rootRouter.get("/", (ctx) => ctx.text("Hello"));
rootRouter.post("/signature", async (ctx: Context) => {
  try {
    const { hash }: { hash: string } = await ctx.req.json();
    const signer = process.env.SIGNER_PRIVATE_KEY;
    if (!signer) {
      throw new Error(`Environment variable SIGNER_PRIVATE_KEY is missing`);
    }
    const wallet = new Wallet(signer);

    let messageBytes;
    if (ethers.utils.isHexString(hash)) {
      messageBytes = ethers.utils.arrayify(hash);
    } else {
      messageBytes = ethers.utils.toUtf8Bytes(hash);
    }
    const signature = await wallet.signMessage(messageBytes);
    return ctx.json({ status: "success", data: signature });
  } catch (error: any) {
    throw new HTTPException(500, { message: error?.message ?? error });
  }
});

export const routers = [rootRouter, userRouter,agentRouter];
