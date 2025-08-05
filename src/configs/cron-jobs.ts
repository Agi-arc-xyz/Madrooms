import cron from "node-cron";
import AgiUtils from "../utils/agi";

namespace crons {
  export const initializeCronJobs = () => {
    // Run every minute
    cron.schedule("0 */2 * * *", AgiUtils.startNewRound);
  };

  export const sampleCronJob = () => {
    console.log("Cron job executed");
  };
}



export default crons;
