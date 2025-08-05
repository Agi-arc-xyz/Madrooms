import { Context } from "hono";
import { HTTPException } from "hono/http-exception";
import IUser from "../../types/user";
import UserService from "./user-model";

namespace UserController {
  export const signUp = async (ctx: Context) => {
    try {
      let user: Partial<IUser> = await ctx.req.json();

      const createdUser = await UserService.createOrGet(user.walletAddress!);

      return ctx.json({
        response: "success",
        data: createdUser,
      });
    } catch (error: any) {
      throw new HTTPException(500, { message: error?.message ?? error });
    }
  };

  export const signIn = async (ctx: Context) => {
    try {
     return ctx.json({
        response: "success",
        data: {},
      });
    } catch (error: any) {
      throw new HTTPException(500, { message: error?.message ?? error });
    }
  };
}

export default UserController;
