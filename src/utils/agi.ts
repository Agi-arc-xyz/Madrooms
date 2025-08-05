import OpenAI from "openai";
import { Agent, Vote, AgentAnswer } from "../types/agents"
import AgentService from "../features/agents/agent-model";
import { v4 as uuidv4 } from 'uuid';
import { ACCESS_TOKEN, ACCESS_TOKEN_SECRET, API_KET_SECRET, API_KEY, claudeClient, CLIENT_URL, openai, xai } from "..";
import { TwitterApi } from "twitter-api-v2";
import { TOPICS } from "./topics";

namespace AgiUtils {
    const AGENTS: Agent[] = [
        {
            id: 'gpt-1',
            name: 'The gpt',
            personality: 'Focus on practical, actionable solutions with real-world implementation steps. Be direct and solution-oriented.',
            model: 'gpt-3.5-turbo'
        },
        {
            id: 'claude-2', 
            name: 'The claude',
            personality: 'Think big picture, innovative, and transformative. Focus on revolutionary ideas and long-term impact.',
            model: 'claude-3-5-haiku-20241022'
        },
        {
            id: 'grok-3',
            name: 'The grok',
            personality: 'Provide data-driven, systematic analysis. Break down complex problems methodically with evidence-based reasoning.',
            model: 'grok-3-mini'
        }
    ]

    export const generateAgentAnswer = async (agent: Agent, topic: string): Promise<string> => {
        try {
            if (agent.id === 'gpt-1') {
                const response = await openai.chat.completions.create({
                    model: agent.model,
                    messages: [
                        {
                            role: 'system',
                            content: `You are "${agent.name}". Keep your answer concise but comprehensive (100-200 words). You are participating in a competitive showdown where judges will vote on the best answer.`
                        },
                        {
                            role: 'user',
                            content: `Question: ${topic}\n\nProvide your unique perspective and solution.`
                        }
                    ],
                    max_tokens: 500,
                    temperature: 0.7
                });
                
                return response.choices[0]?.message?.content || 'No response generated';
                
            } else if (agent.id === 'claude-2') {
                const response: any = await claudeClient.messages.create({
                    model: agent.model,
                    messages: [
                        {
                            role: 'user',
                            content: `You are "${agent.name}". Keep your answer concise but comprehensive (100-200 words). You are participating in a competitive showdown where judges will vote on the best answer.\n\nQuestion: ${topic}\n\nProvide your unique perspective and solution.`
                        }
                    ],
                    max_tokens: 500,
                    temperature: 0.7
                });
                
                return response?.content?.[0]?.text || 'No response generated';
                
            } else if (agent.id === 'grok-3') {
                const response: any = await xai.chat.completions.create({
                    model: agent.model,
                    messages: [
                        {
                            role: 'system',
                            content: `You are "${agent.name}". Keep your answer concise but comprehensive (100-200 words). You are participating in a competitive showdown where judges will vote on the best answer.`
                        },
                        {
                            role: 'user',
                            content: `Question: ${topic}\n\nProvide your unique perspective and solution.`
                        }
                    ],
                    temperature: 0
                });
                
                return response.choices[0]?.message?.content || 
                    response.choices[0]?.message?.reasoning_content || 
                    'No response generated';
                    
            } else {
                console.warn(`Unknown agent ID: ${agent.id}`);
                return `Unknown agent: ${agent.name}`;
            }
            
        } catch (error) {
            console.error(`Error generating answer for ${agent.name}:`, error);
            return `Error generating response for ${agent.name}`;
        }
    }

    export const generateJudgeVotes = async (topic: string, answers: AgentAnswer[]): Promise<Vote[]> => {
        const votes: Vote[] = []
        
        const judges = [
            { id: 'claude-1', criteria: 'practicality and feasibility' },
            { id: 'gpt-2', criteria: 'innovation and creativity' },
            { id: 'grok-3', criteria: 'comprehensive analysis and evidence' }
        ]

        for (const judge of judges) {
            try {
            const answersText = answers.map((a, index) => 
                `Answer ${index + 1} (by ${AGENTS.find(ag => ag.id === a.agentId)?.name}):\n${a.answer}`
            ).join('\n\n---\n\n')
            
            const response = await openai.chat.completions.create({
                model: 'gpt-4',
                messages: [
                {
                    role: 'system',
                    content: `You are a judge evaluating answers based on ${judge.criteria}. You must pick exactly ONE answer as the best but dont alaways pick first take a look all three then pick the best. Respond with only the number (1, 2, or 3) of the best answer.`
                },
                {
                    role: 'user',
                    content: `Topic: ${topic}\n\n${answersText}\n\nWhich answer is best on ${judge.criteria}? but dont alaways pick first take a look all three then pick the best.Respond with only the number (1, 2, or 3).`
                }
                ],
                max_tokens: 10,
                temperature: 0.3
            })
            
            const voteNumber = parseInt(response.choices[0]?.message?.content?.trim() || '1')
            const selectedIndex = Math.max(0, Math.min(2, voteNumber - 1)) // Ensure valid index
            
            votes.push({
                judgeId: judge.id,
                selectedAgentId: answers[selectedIndex].agentId,
                reason: `Selected based on ${judge.criteria}`
            })
            } catch (error) {
            console.error(`Error generating vote for ${judge.id}:`, error)
    
            votes.push({
                judgeId: judge.id,
                selectedAgentId: answers[0].agentId,
                reason: 'Default vote due to error'
            })
            }
        }

        return votes
    }

    function determineResult(votes: Vote[]): { status: 'completed' | 'withdrawn', winner?: string } {
        const voteCounts: Record<string, number> = {}
        
        votes.forEach(vote => {
            voteCounts[vote.selectedAgentId] = (voteCounts[vote.selectedAgentId] || 0) + 1
        })

        const maxVotes = Math.max(...Object.values(voteCounts))
        const winners = Object.keys(voteCounts).filter(agentId => voteCounts[agentId] === maxVotes)

        if (maxVotes >= 2 && winners.length === 1) {
            return { status: 'completed', winner: winners[0] }
        } else {
            return { status: 'withdrawn' }
        }
    }

    export const startNewRound = async () => {
        try {
            const existingRound = await AgentService.getCurrentRound()
            if (existingRound) {
                console.log('Round already active, skipping...')
                return
            }

            const previousRounds : any = await AgentService.getAllRounds(); 
            const usedTopics = previousRounds.map((round:any) => round.topic);

            const unusedTopics = TOPICS.filter(topic => !usedTopics.includes(topic));
            let topic: string;

            if (unusedTopics.length === 0) {
                topic = await generateNewTopicFromOpenAI(usedTopics);
            }else{
                topic = unusedTopics[Math.floor(Math.random() * unusedTopics.length)];
            }

            const roundId = uuidv4();

            console.log(`Starting new round: ${topic}`)

            const newRound = await AgentService.createRound({
                roundId: roundId,
                topic,
                agents: AGENTS,
                answers: [],
                votes: [],
                status: 'active',
                startTime: new Date()
            })

            const answerPromises = AGENTS.map(async (agent) => {
            const answer = await generateAgentAnswer(agent, topic)
            return {
                agentId: agent.id,
                answer,
                timestamp: new Date()
            }
            })

            const answers = await Promise.all(answerPromises)
            console.log('agent answers generated',answers)

            const votes = await generateJudgeVotes(topic, answers)
            console.log('judge votes generated',votes)

            const result = determineResult(votes)
            console.log('Round result',result)
        
            const updatedRound : any = await AgentService.updateRound(roundId, {
                answers,
                votes,
                status: result.status,
                winner: result.winner,
                endTime: new Date()
            })

const message = 
  `MAD Topic: ${updatedRound.topic}
${updatedRound.status === 'completed' 
  ? `Winner by AI Consensus: ${updatedRound.winner.split('-')[0]}` 
  : 'Round Withdrawn'}
Log: ${CLIENT_URL}/conversations?id=${updatedRound.roundId}

${updatedRound.winner.split('-')[0] === 'claude' ?
"@AnthropicAI" : updatedRound.winner.split('-')[0] === 'grok' ? 
"@xAI" : updatedRound.winner.split('-')[0] === 'gpt' &&
"@OpenAI"
}
`;

            await postOnTwitter(message)
            console.log(`Round completed: ${result.status}${result.winner ? ` - Winner: ${AGENTS.find(a => a.id === result.winner)?.name}` : ''}`)
            
        } catch (error) {
            console.error('Error in round execution:', error)
        }
    }

    export const postOnTwitter = async (message:string) => {
        try{
            const twitterClient = new TwitterApi({
                appKey: API_KEY,
                appSecret: API_KET_SECRET,
                accessToken: ACCESS_TOKEN,
                accessSecret: ACCESS_TOKEN_SECRET,
            });
            
            await twitterClient.v2.tweet(message);
            
        }catch(error){
            console.log(error);
        }
    };

    const generateNewTopicFromOpenAI = async (usedTopics: string[]): Promise<string> => {
        const prompt = `Here are some example debate topics used in an AI agent game:\n\n` +
            usedTopics.slice(0, 5).map((t, i) => `${i + 1}. ${t}`).join('\n') + 
            `\n\nNow generate one new original debate topic in a similar style.`;

        const response = await openai.chat.completions.create({
            messages: [{ role: 'user', content: prompt }],
            model: 'gpt-4',
            temperature: 1,
            max_tokens: 60,
        });

        const generated = response.choices[0]?.message.content?.trim();
        return generated || 'Propose a future-oriented AGI policy reform.';
    };
}
export default AgiUtils;