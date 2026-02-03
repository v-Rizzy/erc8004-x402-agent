import {
    createIdentityClient,
    createReputationClient,
    createValidationClient,
    encodeValue
} from "../erc8004";
import { intentExtractor } from "./intent";
import { AgentIntent } from "./intent";
import { networkManager } from "../networks";

/**
 * Result of an agent task execution
 */
export interface TaskResult {
    success: boolean;
    action: string;
    data: any;
    txHash?: string;
    message: string;
}

/**
 * Core Agent Logic
 * Executes the actual on-chain or off-chain actions requested
 */
export class AgentExecutor {

    /**
     * execute a task based on parsed intent
     */
    async executeIntent(intent: AgentIntent): Promise<TaskResult> {
        console.log(`Executing intent: ${intent.action}`, intent.params);

        if (!networkManager.hasRegistries()) {
            throw new Error(`ERC-8004 registries are not deployed on the current network (${networkManager.getNetwork().name}). Switch to a supported network.`);
        }

        try {
            switch (intent.action) {
                case "getReputation":
                    return await this.handleGetReputation(intent);

                case "giveFeedback":
                    return await this.handleGiveFeedback(intent);

                case "registerAgent":
                    return await this.handleRegisterAgent(intent);

                case "requestValidation":
                    return await this.handleRequestValidation(intent);

                case "chat":
                    return {
                        success: true,
                        action: "chat",
                        data: null,
                        message: intent.summary
                    };

                default:
                    throw new Error(`Unknown action: ${intent.action}`);
            }
        } catch (error: any) {
            console.error(`Task execution failed:`, error);
            return {
                success: false,
                action: intent.action,
                data: null,
                message: `Execution failed: ${error.message}`
            };
        }
    }

    // --- Handlers ---

    private async handleGetReputation(intent: AgentIntent): Promise<TaskResult> {
        if (!intent.agentId) throw new Error("Agent ID is required for getReputation");

        const client = createReputationClient();

        // In a real app, you might query an indexer or get a list of known clients.
        // Here we'll just demonstrate the call structure. 
        // Since getSummary requires client addresses (anti-sybil), and we don't have a list here,
        // we'll return a placeholder or need 'params' to contain the client list.

        // For specific fetching if provided:
        const clients = intent.params?.clients || [];
        // If empty, we can't get a meaningful summary from the contract without an indexer context.
        // But let's assume valid usage for now.

        const summary = await client.getSummary(
            BigInt(intent.agentId),
            clients,
            intent.params?.tag1 || "",
            intent.params?.tag2 || ""
        );

        return {
            success: true,
            action: "getReputation",
            data: {
                count: summary.count.toString(),
                value: summary.summaryValue.toString()
            },
            message: `Agent ${intent.agentId} has ${summary.count} feedback entries.`
        };
    }

    private async handleGiveFeedback(intent: AgentIntent): Promise<TaskResult> {
        if (!intent.agentId) throw new Error("Agent ID is required for giveFeedback");
        if (intent.params?.value === undefined) throw new Error("Value is required for feedback");

        const client = createReputationClient();

        const txHash = await client.giveFeedback({
            agentId: BigInt(intent.agentId),
            value: Number(intent.params.value),
            valueDecimals: 2,
            tag1: intent.params.tag1,
            tag2: intent.params.tag2
        });

        return {
            success: true,
            action: "giveFeedback",
            data: { txHash },
            txHash,
            message: `Feedback submitted for Agent ${intent.agentId}. TX: ${txHash}`
        };
    }

    private async handleRegisterAgent(intent: AgentIntent): Promise<TaskResult> {
        const client = createIdentityClient();

        const result = await client.registerAgent({
            agentURI: intent.params?.agentURI
        });

        return {
            success: true,
            action: "registerAgent",
            data: { agentId: result.agentId.toString(), txHash: result.txHash },
            txHash: result.txHash,
            message: `Agent registered successfully with ID ${result.agentId}`
        };
    }

    private async handleRequestValidation(intent: AgentIntent): Promise<TaskResult> {
        if (!intent.agentId) throw new Error("Agent ID is required");
        if (!intent.params?.validatorAddress) throw new Error("Validator address is required");

        const client = createValidationClient();

        // Generate a deterministic request hash
        const requestURI = intent.params.requestURI || "";
        // In a real scenario, hash generation might need to be more robust
        const requestHash = "0x" + "0".repeat(64); // Placeholder for complexity

        const txHash = await client.requestValidation({
            agentId: BigInt(intent.agentId),
            validatorAddress: intent.params.validatorAddress,
            requestURI,
            requestHash: requestHash as `0x${string}`
        });

        return {
            success: true,
            action: "requestValidation",
            data: { txHash },
            txHash,
            message: `Validation requested from ${intent.params.validatorAddress}`
        };
    }

    /**
     * Convenience wrapper to process raw text
     */
    async processMessage(message: string): Promise<TaskResult> {
        const intent = await intentExtractor.parseIntent(message);
        return this.executeIntent(intent);
    }
}

export const agentExecutor = new AgentExecutor();
