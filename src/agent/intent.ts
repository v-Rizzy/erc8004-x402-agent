import OpenAI from "openai";
import { config } from "../config";

/**
 * Tools available to the agent for function calling
 */
export const AGENT_TOOLS = [
    {
        type: "function" as const,
        function: {
            name: "execute_agent_task",
            description: "Execute a specific ERC-8004 agent task",
            parameters: {
                type: "object",
                properties: {
                    action: {
                        type: "string",
                        enum: [
                            "getReputation",
                            "giveFeedback",
                            "registerAgent",
                            "requestValidation",
                            "discoverAgents"
                        ],
                        description: "The specific action to perform"
                    },
                    agentId: {
                        type: "integer",
                        description: "The ID of the target agent (if applicable)"
                    },
                    params: {
                        type: "object",
                        description: "Additional parameters for the action",
                        properties: {
                            value: { type: "number", description: "Reputation score (-100 to 100)" },
                            tag1: { type: "string", description: "Primary tag for feedback" },
                            tag2: { type: "string", description: "Secondary tag for feedback" },
                            validatorAddress: { type: "string", description: "Address of validator to request" },
                            agentURI: { type: "string", description: "URI for agent registration" }
                        }
                    }
                },
                required: ["action"],
            },
        },
    },
];

/**
 * Parsed intent from natural language
 */
export interface AgentIntent {
    action: string;
    agentId?: number;
    params?: Record<string, any>;
    summary: string;
}

/**
 * AI Intent Extractor
 * Uses Gemini (via OpenAI-compatible SDK) to convert natural language into structured commands
 */
export class IntentExtractor {
    private client: OpenAI;

    constructor() {
        // Configure for Gemini using OpenAI SDK
        this.client = new OpenAI({
            apiKey: config.geminiApiKey,
            baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
        });
    }

    /**
     * Parse a user message into an agent intent
     */
    async parseIntent(userMessage: string): Promise<AgentIntent> {
        try {
            const response = await this.client.chat.completions.create({
                model: "gemini-1.5-flash", // Or standard gemini-pro
                messages: [
                    {
                        role: "system",
                        content: `You are an intelligent ERC-8004 Agent assistant. 
            Your goal is to understand user requests related to agent identity, reputation, and validation.
            Always use the 'execute_agent_task' tool when the user wants to perform an on-chain action.
            If the request is unclear, ask for clarification.`
                    },
                    { role: "user", content: userMessage }
                ],
                tools: AGENT_TOOLS,
                tool_choice: "auto",
            });

            const message = response.choices[0].message;

            // Check if the model called a tool
            if (message.tool_calls && message.tool_calls.length > 0) {
                const toolCall = message.tool_calls[0];

                if (toolCall.function.name === "execute_agent_task") {
                    const args = JSON.parse(toolCall.function.arguments);

                    return {
                        action: args.action,
                        agentId: args.agentId,
                        params: args.params,
                        summary: `I will ${args.action} ${args.agentId ? 'for agent ' + args.agentId : ''}.`
                    };
                }
            }

            // If no tool call, return a generic chat response intent (or handle as error for API)
            return {
                action: "chat",
                summary: message.content || "I didn't understand that request."
            };

        } catch (error) {
            console.error("Error extracting intent:", error);
            throw new Error("Failed to process natural language request");
        }
    }
}

// Singleton instance
export const intentExtractor = new IntentExtractor();
