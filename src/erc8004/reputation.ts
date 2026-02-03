import { getContract, PublicClient, WalletClient } from "viem";
import { networkManager } from "../networks";
import { ReputationRegistryABI } from "./abis";
import type {
    FeedbackEntry,
    GiveFeedbackParams,
    ReputationSummary,
    encodeValue,
} from "./types";
import { encodeValue as encodeValueFn, decodeValue } from "./types";

/**
 * Reputation Registry client for ERC-8004 feedback system
 *
 * Provides functions for:
 * - Giving feedback to agents
 * - Reading feedback entries
 * - Aggregating reputation summaries
 * - Revoking feedback
 */
export class ReputationClient {
    private publicClient: PublicClient;
    private walletClient: WalletClient;
    private readonly address: `0x${string}`;

    constructor() {
        const registries = networkManager.getRegistryAddresses();

        if (registries.reputation === "0x0000000000000000000000000000000000000000") {
            throw new Error(
                `Reputation Registry not yet deployed on ${networkManager.getNetwork().name}`
            );
        }

        this.address = registries.reputation;
        this.publicClient = networkManager.getPublicClient();
        this.walletClient = networkManager.getWalletClient();
    }

    /**
     * Get the contract address
     */
    getAddress(): `0x${string}` {
        return this.address;
    }

    /**
     * Give feedback for an agent
     *
     * @param params - Feedback parameters
     * @returns Transaction hash
     */
    async giveFeedback(params: GiveFeedbackParams): Promise<`0x${string}`> {
        const account = networkManager.getAccount();
        const { value, decimals } = encodeValueFn(params.value, params.valueDecimals || 0);

        const txHash = await this.walletClient.writeContract({
            address: this.address,
            abi: ReputationRegistryABI,
            functionName: "giveFeedback",
            args: [
                params.agentId,
                value,
                decimals,
                params.tag1 || "",
                params.tag2 || "",
                params.endpoint || "",
                params.feedbackURI || "",
                params.feedbackHash || "0x0000000000000000000000000000000000000000000000000000000000000000",
            ],
            account,
            chain: networkManager.getNetwork().chain,
        });

        await this.publicClient.waitForTransactionReceipt({ hash: txHash });

        console.log(`✓ Feedback given for agent ${params.agentId}: ${params.value}`);

        return txHash;
    }

    /**
     * Read a specific feedback entry
     */
    async readFeedback(
        agentId: bigint,
        clientAddress: `0x${string}`,
        feedbackIndex: bigint
    ): Promise<FeedbackEntry> {
        const result = await this.publicClient.readContract({
            address: this.address,
            abi: ReputationRegistryABI,
            functionName: "readFeedback",
            args: [agentId, clientAddress, feedbackIndex],
        });

        const [value, valueDecimals, tag1, tag2, isRevoked] = result as [
            bigint,
            number,
            string,
            string,
            boolean
        ];

        return {
            agentId,
            clientAddress,
            feedbackIndex,
            value,
            valueDecimals,
            tag1,
            tag2,
            isRevoked,
        };
    }

    /**
     * Get all clients who have given feedback to an agent
     */
    async getClients(agentId: bigint): Promise<`0x${string}`[]> {
        return this.publicClient.readContract({
            address: this.address,
            abi: ReputationRegistryABI,
            functionName: "getClients",
            args: [agentId],
        }) as Promise<`0x${string}`[]>;
    }

    /**
     * Get aggregated reputation summary for an agent
     *
     * @param agentId - Agent ID
     * @param clientAddresses - Addresses to include (required, for anti-Sybil)
     * @param tag1 - Filter by primary tag
     * @param tag2 - Filter by secondary tag
     */
    async getSummary(
        agentId: bigint,
        clientAddresses: `0x${string}`[],
        tag1: string = "",
        tag2: string = ""
    ): Promise<ReputationSummary> {
        const result = await this.publicClient.readContract({
            address: this.address,
            abi: ReputationRegistryABI,
            functionName: "getSummary",
            args: [agentId, clientAddresses, tag1, tag2],
        });

        const [count, summaryValue, summaryValueDecimals] = result as [bigint, bigint, number];

        return {
            count,
            summaryValue,
            summaryValueDecimals,
        };
    }

    /**
     * Get reputation summary with decoded value
     */
    async getReputationScore(
        agentId: bigint,
        clientAddresses: `0x${string}`[],
        tag1: string = "",
        tag2: string = ""
    ): Promise<{ count: number; averageScore: number }> {
        const summary = await this.getSummary(agentId, clientAddresses, tag1, tag2);

        return {
            count: Number(summary.count),
            averageScore: decodeValue(summary.summaryValue, summary.summaryValueDecimals),
        };
    }

    /**
     * Revoke previously given feedback
     */
    async revokeFeedback(agentId: bigint, feedbackIndex: bigint): Promise<`0x${string}`> {
        const account = networkManager.getAccount();

        const txHash = await this.walletClient.writeContract({
            address: this.address,
            abi: ReputationRegistryABI,
            functionName: "revokeFeedback",
            args: [agentId, feedbackIndex],
            account,
            chain: networkManager.getNetwork().chain,
        });

        await this.publicClient.waitForTransactionReceipt({ hash: txHash });

        console.log(`✓ Feedback revoked for agent ${agentId}, index ${feedbackIndex}`);

        return txHash;
    }

    /**
     * Append a response to existing feedback
     */
    async appendResponse(
        agentId: bigint,
        clientAddress: `0x${string}`,
        feedbackIndex: bigint,
        responseURI: string,
        responseHash: `0x${string}` = "0x0000000000000000000000000000000000000000000000000000000000000000"
    ): Promise<`0x${string}`> {
        const account = networkManager.getAccount();

        const txHash = await this.walletClient.writeContract({
            address: this.address,
            abi: ReputationRegistryABI,
            functionName: "appendResponse",
            args: [agentId, clientAddress, feedbackIndex, responseURI, responseHash],
            account,
            chain: networkManager.getNetwork().chain,
        });

        await this.publicClient.waitForTransactionReceipt({ hash: txHash });

        return txHash;
    }

    /**
     * Get contract version
     */
    async getVersion(): Promise<string> {
        return this.publicClient.readContract({
            address: this.address,
            abi: ReputationRegistryABI,
            functionName: "getVersion",
        }) as Promise<string>;
    }
}

/**
 * Create a reputation client for the current network
 */
export function createReputationClient(): ReputationClient {
    return new ReputationClient();
}
