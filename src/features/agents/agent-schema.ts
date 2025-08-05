import env from "../../constants/environment";
import { Schema, model } from "mongoose";
import {Round,Agent} from "../../types/agents";

let agentsSchema = new Schema<any>(
  {
    roundId: {
      type: String
    },
    topic:{
      type: String
    },
    agents:{
      type: Array      
    },
    answers: {
      type: Array
    },
    votes: {
      type: Array
    },
    status: {
      type: String
    },
    startTime: {
      type: Date
    },
    endTime: {
      type: Date
    },
    winner: {
      type: String
    },
  },
  {
    timestamps: true,
  }
);

const AgentsModel = model(`${env.PROJECT_NAME}-agents`, agentsSchema);

export default AgentsModel;
