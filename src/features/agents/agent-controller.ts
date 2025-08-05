import { Context } from "hono"
import AgentService from "./agent-model"

namespace AgentController {
    export const getRounds = async (ctx:Context) => {
        try{
            const page : any = await ctx.req.query("page");
            const rounds : any = await AgentService.getAgentsRound(page)
            
            return ctx.json({
                response: "success",
                data: rounds.agents,
                totalPages: rounds.lastPage,
                logs: rounds.total,
                winnerAgents: rounds.countAgentsWinnerWithName
            })
        }catch(error){
            return ctx.json({ response: "error", data: error })
        }
    };

     export const getRoundsById = async (ctx:Context) => {
        try{
            const {id} = ctx.req.param();
            const rounds = await AgentService.getAgentsRoundById(id);
            return ctx.json({
                response: "success",
                data: rounds
            })
        }catch(error){
            return ctx.json({ response: "error", data: error })
        }
    };
}
export default AgentController