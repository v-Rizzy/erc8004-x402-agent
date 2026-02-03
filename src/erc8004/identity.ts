import { getContract, GetContractReturnType, PublicClient, WalletClient } from "viem";
import { networkManager } from "../networks";
import { IdentityRegistryABI } from "./abis";
import type { AgentInfo, AgentRegistration, RegisterAgentParams } from "./types";

/**
 * Identity Registry client for ERC-8004 agent management
 *
 * Provides functions for:
 * - Registering new agents
 * - Fetching agent info
 * - Managing agent metadata
 * - Agent wallet operations
 */
export class IdentityClient {
    private publicClient: PublicClient;
    private walletClient: WalletClient;
    private contract: any;
    private readonly address: `0x${string}`;

    constructor() {
        const registries = networkManager.getRegistryAddresses();

        if (registries.identity === "0x0000000000000000000000000000000000000000") {
            throw new Error(
                `Identity Registry not yet deployed on ${networkManager.getNetwork().name}`
            );
        }

        this.address = registries.identity;
        this.publicClient = networkManager.getPublicClient();
        this.walletClient = networkManager.getWalletClient();

        this.contract = getContract({
            address: this.address,
            abi: IdentityRegistryABI,
            client: { public: this.publicClient, wallet: this.walletClient },
        });
    }

    /**
     * Get the contract address
     */
    getAddress(): `0x${string}` {
        return this.address;
    }

    /**
     * Register a new agent
     *
     * @param params - Registration parameters
     * @returns Agent ID and transaction hash
     */
    async registerAgent(params: RegisterAgentParams = {}): Promise<{
        agentId: bigint;
        txHash: `0x${string}`;
    }> {
        const account = networkManager.getAccount();
        let txHash: `0x${string}`;

        if (params.agentURI && params.metadata && params.metadata.length > 0) {
            // Register with URI and metadata
            txHash = await this.walletClient.writeContract({
                address: this.address,
                abi: IdentityRegistryABI,
                functionName: "register",
                args: [params.agentURI, params.metadata],
                account,
                chain: networkManager.getNetwork().chain,
            });
        } else if (params.agentURI) {
            // Register with URI only
            txHash = await this.walletClient.writeContract({
                address: this.address,
                abi: IdentityRegistryABI,
                functionName: "register",
                args: [params.agentURI],
                account,
                chain: networkManager.getNetwork().chain,
            });
        } else {
            // Register with no URI (minimal registration)
            txHash = await this.walletClient.writeContract({
                address: this.address,
                abi: IdentityRegistryABI,
                functionName: "register",
                args: [],
                account,
                chain: networkManager.getNetwork().chain,
            });
        }

        // Wait for transaction receipt
        const receipt = await this.publicClient.waitForTransactionReceipt({ hash: txHash });

        // Parse the Registered event to get agentId
        // For now, we'll read from the logs (simplified)
        // In production, you'd want to decode the event properly
        const agentId = BigInt(1); // Placeholder - should decode from logs

        console.log(`✓ Agent registered with txHash: ${txHash}`);

        return { agentId, txHash };
    }

    /**
     * Get agent owner address
     */
    async getAgentOwner(agentId: bigint): Promise<`0x${string}`> {
        return this.publicClient.readContract({
            address: this.address,
            abi: IdentityRegistryABI,
            functionName: "ownerOf",
            args: [agentId],
        }) as Promise<`0x${string}`>;
    }

    /**
     * Get agent URI (points to registration JSON)
     */
    async getAgentURI(agentId: bigint): Promise<string> {
        return this.publicClient.readContract({
            address: this.address,
            abi: IdentityRegistryABI,
            functionName: "tokenURI",
            args: [agentId],
        }) as Promise<string>;
    }

    /**
     * Get agent wallet address
     */
    async getAgentWallet(agentId: bigint): Promise<`0x${string}`> {
        return this.publicClient.readContract({
            address: this.address,
            abi: IdentityRegistryABI,
            functionName: "getAgentWallet",
            args: [agentId],
        }) as Promise<`0x${string}`>;
    }

    /**
     * Get on-chain metadata for an agent
     */
    async getMetadata(agentId: bigint, key: string): Promise<`0x${string}`> {
        return this.publicClient.readContract({
            address: this.address,
            abi: IdentityRegistryABI,
            functionName: "getMetadata",
            args: [agentId, key],
        }) as Promise<`0x${string}`>;
    }

    /**
     * Set on-chain metadata for an agent
     */
    async setMetadata(
        agentId: bigint,
        key: string,
        value: `0x${string}`
    ): Promise<`0x${string}`> {
        const account = networkManager.getAccount();

        const txHash = await this.walletClient.writeContract({
            address: this.address,
            abi: IdentityRegistryABI,
            functionName: "setMetadata",
            args: [agentId, key, value],
            account,
            chain: networkManager.getNetwork().chain,
        });

        await this.publicClient.waitForTransactionReceipt({ hash: txHash });

        return txHash;
    }

    /**
     * Check if an address is authorized for an agent
     */
    async isAuthorized(spender: `0x${string}`, agentId: bigint): Promise<boolean> {
        return this.publicClient.readContract({
            address: this.address,
            abi: IdentityRegistryABI,
            functionName: "isAuthorizedOrOwner",
            args: [spender, agentId],
        }) as Promise<boolean>;
    }

    /**
     * Get full agent info (on-chain data)
     */
    async getAgentInfo(agentId: bigint): Promise<AgentInfo> {
        const [owner, wallet, uri] = await Promise.all([
            this.getAgentOwner(agentId),
            this.getAgentWallet(agentId),
            this.getAgentURI(agentId),
        ]);

        return {
            agentId,
            owner,
            wallet,
            uri,
        };
    }

    /**
     * Get full agent info including off-chain registration data
     */
    async getAgentInfoWithRegistration(agentId: bigint): Promise<AgentInfo> {
        const info = await this.getAgentInfo(agentId);

        // Fetch registration JSON if URI is set
        if (info.uri) {
            try {
                const response = await fetch(info.uri);
                if (response.ok) {
                    info.registration = (await response.json()) as AgentRegistration;
                }
            } catch (error) {
                console.warn(`Failed to fetch registration for agent ${agentId}:`, error);
            }
        }

        return info;
    }

    /**
     * Get contract version
     */
    async getVersion(): Promise<string> {
        return this.publicClient.readContract({
            address: this.address,
            abi: IdentityRegistryABI,
            functionName: "getVersion",
        }) as Promise<string>;
    }
}

/**
 * Create an identity client for the current network
 */
export function createIdentityClient(): IdentityClient {
    return new IdentityClient();
}
