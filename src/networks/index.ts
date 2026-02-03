import { createPublicClient, createWalletClient, http, PublicClient, WalletClient } from "viem";
import { privateKeyToAccount, PrivateKeyAccount } from "viem/accounts";
import { NetworkConfig, getNetwork } from "./chains";
import { config } from "../config";

/**
 * Network manager for easy network switching and client creation
 */
class NetworkManager {
    private currentNetwork: NetworkConfig | null = null;
    private account: PrivateKeyAccount | null = null;
    private publicClient: PublicClient | null = null;
    private walletClient: WalletClient | null = null;

    /**
     * Initialize with a network and private key
     */
    initialize(networkId: string, privateKey: `0x${string}`): void {
        this.currentNetwork = getNetwork(networkId);
        this.account = privateKeyToAccount(privateKey);

        // Create clients
        this.publicClient = createPublicClient({
            chain: this.currentNetwork.chain,
            transport: http(),
        });

        this.walletClient = createWalletClient({
            chain: this.currentNetwork.chain,
            account: this.account,
            transport: http(),
        });

        console.log(`✓ Network initialized: ${this.currentNetwork.name}`);
        console.log(`  Chain ID: ${this.currentNetwork.chain.id}`);
        console.log(`  Agent wallet: ${this.account.address}`);
    }

    /**
     * Switch to a different network
     */
    switchNetwork(networkId: string): void {
        if (!this.account) {
            throw new Error("NetworkManager not initialized. Call initialize() first.");
        }

        this.currentNetwork = getNetwork(networkId);

        // Recreate clients for new network
        this.publicClient = createPublicClient({
            chain: this.currentNetwork.chain,
            transport: http(),
        });

        this.walletClient = createWalletClient({
            chain: this.currentNetwork.chain,
            account: this.account,
            transport: http(),
        });

        console.log(`↻ Switched to network: ${this.currentNetwork.name}`);
    }

    /**
     * Get current network configuration
     */
    getNetwork(): NetworkConfig {
        if (!this.currentNetwork) {
            throw new Error("NetworkManager not initialized. Call initialize() first.");
        }
        return this.currentNetwork;
    }

    /**
     * Get the agent account
     */
    getAccount(): PrivateKeyAccount {
        if (!this.account) {
            throw new Error("NetworkManager not initialized. Call initialize() first.");
        }
        return this.account;
    }

    /**
     * Get public client for reading blockchain state
     */
    getPublicClient(): PublicClient {
        if (!this.publicClient) {
            throw new Error("NetworkManager not initialized. Call initialize() first.");
        }
        return this.publicClient;
    }

    /**
     * Get wallet client for signing transactions
     */
    getWalletClient(): WalletClient {
        if (!this.walletClient) {
            throw new Error("NetworkManager not initialized. Call initialize() first.");
        }
        return this.walletClient;
    }

    /**
     * Get registry addresses for current network
     */
    getRegistryAddresses() {
        return this.getNetwork().registries;
    }

    /**
     * Check if current network has ERC-8004 registries deployed
     */
    hasRegistries(): boolean {
        const registries = this.getRegistryAddresses();
        const zeroAddress = "0x0000000000000000000000000000000000000000";
        return registries.identity !== zeroAddress && registries.reputation !== zeroAddress;
    }
}

// Singleton instance
export const networkManager = new NetworkManager();

// Re-export for convenience
export { getNetwork, getAvailableNetworks, getTestnetNetworks, getMainnetNetworks } from "./chains";
export type { NetworkConfig, RegistryAddresses } from "./chains";
