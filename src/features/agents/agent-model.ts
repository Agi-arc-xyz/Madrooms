import { Round } from "../../types/agents"
import AgentsModel from "./agent-schema"

namespace AgentService{
    export const getCurrentRound = async (): Promise<Round | null> => {
        try {
            return await AgentsModel.findOne(
            { status: 'active' },
            { sort: { startTime: -1 } }
            )
        } catch (error) {
            console.error('Error fetching current round:', error)
            return null
        }
    };

    export const createRound = async (roundData: Omit<Round, '_id' | 'createdAt' | 'updatedAt'>): Promise<Round> => {
        try{
            const now = new Date()
            const round: Round = {
                ...roundData,
                createdAt: now,
                updatedAt: now
            }
            
            const result = await AgentsModel.create(round)
            return { ...round, _id: result._id as any }
        } catch (error) {
            console.error('Error creating round:', error)
            throw error
        }
    };

    export const updateRound = async (roundId: string, updateData: Partial<Round>): Promise<Round | any> => {
        try{
            const result = await AgentsModel.findOneAndUpdate(
                { roundId },
                { 
                    $set: { 
                        ...updateData, 
                        updatedAt: new Date() 
                    } 
                },
                { new: true }
            )

            if (!result) {
                throw new Error('Round not found or update failed')
            }
            
            return result

        }catch (error) {
            console.error('Error updating round:', error)
        }
    };

    export const getAgentsRound = async (page: number) => {
        try{
            const limit = 6;

			const pageIdx = page - 1;

            const skip = pageIdx * limit;
            const total = await AgentsModel.countDocuments({});
            const agents = await AgentsModel
                .find({})
                .sort({ startTime: -1 })
                .limit(limit)
                .select('roundId _id createdAt updatedAt status winner')
                .skip(skip);

            const countAgentsWinnerWithName = await AgentsModel.aggregate([
                { $match: { status: 'completed' } },
                { $group: { _id: '$winner', count: { $sum: 1 } } }
            ])
            
            return {
                total,
                page,
                lastPage: Math.ceil(total / limit),
                agents,
                countAgentsWinnerWithName
            }

        } catch (error) {
            console.error('Error fetching current round:', error)
            return null
        }
    };

    export const getAgentsRoundById = async (id:string) => {
        try{
            return await AgentsModel
                .find({roundId: id});
        } catch (error) {
            console.error('Error fetching current round:', error)
            return null
        }
    };

    export const getAllRounds = async () => {
        try{
            return await AgentsModel
                .find({});
        } catch (error) {
            console.error('Error fetching current round:', error)
            return null
        }
    };

}

export default AgentService;