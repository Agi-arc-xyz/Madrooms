import { ObjectId } from "mongoose"

interface Agent {
  id: string
  name: string
  personality: string
  model: string
}

interface Round {
  _id?: ObjectId
  roundId: string
  topic: string
  agents: Agent[]
  answers: AgentAnswer[]
  votes: Vote[]
  status: 'active' | 'completed' | 'withdrawn'
  startTime: Date
  endTime?: Date
  winner?: string
  createdAt: Date
  updatedAt: Date
}

interface AgentAnswer {
  agentId: string
  answer: string
  timestamp: Date
}

interface Vote {
  judgeId: string
  selectedAgentId: string
  reason?: string
}
export { Agent, Round, AgentAnswer, Vote };