import { Chain } from "viem";
import {
    mainnet,
    sepolia,
    polygon,
    polygonAmoy,
    base,
    baseSepolia,
    arbitrum,
    optimism,
} from "viem/chains";

/**
 * ERC-8004 Registry addresses for a network
 */
export interface RegistryAddresses {
    identity: `0x${string}`;
    reputation: `0x${string}`;
    validation?: `0x${string}`;
}

/**
 * Network configuration including chain info, USDC address, and registry addresses
 */
export interface NetworkConfig {
    /** Network identifier */
    id: string;
    /** Human-readable name */
    name: string;
    /** viem Chain object */
    chain: Chain;
    /** CAIP-2 chain identifier for x402 */
    caip2: string;
    /** USDC token address */
    usdcAddress: `0x${string}`;
    /** x402 facilitator URL */
    facilitatorUrl: string;
    /** ERC-8004 registry addresses */
    registries: RegistryAddresses;
    /** Whether this network is a testnet */
    isTestnet: boolean;
}

/**
 * All supported networks with their configurations
 *
 * Registry addresses from: https://github.com/erc-8004/erc-8004-contracts
 */
export const NETWORKS: Record<string, NetworkConfig> = {
    // Ethereum Mainnet
    ethereum: {
        id: "ethereum",
        name: "Ethereum Mainnet",
        chain: mainnet,
        caip2: "eip155:1",
        usdcAddress: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
        facilitatorUrl: "https://x402.org/facilitator",
        registries: {
            identity: "0x8004A169FB4a3325136EB29fA0ceB6D2e539a432",
            reputation: "0x8004BAa17C55a88189AE136b182e5fdA19dE9b63",
        },
        isTestnet: false,
    },

    // Ethereum Sepolia
    "ethereum-sepolia": {
        id: "ethereum-sepolia",
        name: "Ethereum Sepolia",
        chain: sepolia,
        caip2: "eip155:11155111",
        usdcAddress: "0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238", // Sepolia USDC
        facilitatorUrl: "https://x402.org/facilitator",
        registries: {
            identity: "0x8004A818BFB912233c491871b3d84c89A494BD9e",
            reputation: "0x8004B663056A597Dffe9eCcC1965A193B7388713",
        },
        isTestnet: true,
    },

    // Polygon Mainnet
    polygon: {
        id: "polygon",
        name: "Polygon Mainnet",
        chain: polygon,
        caip2: "eip155:137",
        usdcAddress: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359", // Native USDC on Polygon
        facilitatorUrl: "https://x402.org/facilitator",
        registries: {
            identity: "0x8004A169FB4a3325136EB29fA0ceB6D2e539a432",
            reputation: "0x8004BAa17C55a88189AE136b182e5fdA19dE9b63",
        },
        isTestnet: false,
    },

    // Polygon Amoy (testnet)
    "polygon-amoy": {
        id: "polygon-amoy",
        name: "Polygon Amoy",
        chain: polygonAmoy,
        caip2: "eip155:80002",
        usdcAddress: "0x41E94Eb019C0762f9Bfcf9Fb1E58725BfB0e7582", // Amoy USDC
        facilitatorUrl: "https://x402.org/facilitator",
        registries: {
            identity: "0x8004A818BFB912233c491871b3d84c89A494BD9e",
            reputation: "0x8004B663056A597Dffe9eCcC1965A193B7388713",
        },
        isTestnet: true,
    },

    // Base Mainnet
    base: {
        id: "base",
        name: "Base Mainnet",
        chain: base,
        caip2: "eip155:8453",
        usdcAddress: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
        facilitatorUrl: "https://x402.org/facilitator",
        registries: {
            // Not yet deployed - use Ethereum mainnet addresses as placeholder
            identity: "0x8004A169FB4a3325136EB29fA0ceB6D2e539a432",
            reputation: "0x8004BAa17C55a88189AE136b182e5fdA19dE9b63",
        },
        isTestnet: false,
    },

    // Base Sepolia
    "base-sepolia": {
        id: "base-sepolia",
        name: "Base Sepolia",
        chain: baseSepolia,
        caip2: "eip155:84532",
        usdcAddress: "0x036CbD53842c5426634e7929541eC2318f3dCF7e",
        facilitatorUrl: "https://x402.org/facilitator",
        registries: {
            // Not yet deployed - will update when available
            identity: "0x0000000000000000000000000000000000000000",
            reputation: "0x0000000000000000000000000000000000000000",
        },
        isTestnet: true,
    },

    // Arbitrum One
    arbitrum: {
        id: "arbitrum",
        name: "Arbitrum One",
        chain: arbitrum,
        caip2: "eip155:42161",
        usdcAddress: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831", // Native USDC on Arbitrum
        facilitatorUrl: "https://x402.org/facilitator",
        registries: {
            // Not yet deployed
            identity: "0x0000000000000000000000000000000000000000",
            reputation: "0x0000000000000000000000000000000000000000",
        },
        isTestnet: false,
    },

    // Optimism
    optimism: {
        id: "optimism",
        name: "Optimism",
        chain: optimism,
        caip2: "eip155:10",
        usdcAddress: "0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85", // Native USDC on Optimism
        facilitatorUrl: "https://x402.org/facilitator",
        registries: {
            // Not yet deployed
            identity: "0x0000000000000000000000000000000000000000",
            reputation: "0x0000000000000000000000000000000000000000",
        },
        isTestnet: false,
    },
};

/**
 * Get network configuration by ID
 * @throws Error if network is not supported
 */
export function getNetwork(networkId: string): NetworkConfig {
    const network = NETWORKS[networkId];
    if (!network) {
        const available = Object.keys(NETWORKS).join(", ");
        throw new Error(`Unknown network: ${networkId}. Available networks: ${available}`);
    }
    return network;
}

/**
 * Get all available network IDs
 */
export function getAvailableNetworks(): string[] {
    return Object.keys(NETWORKS);
}

/**
 * Get all testnet network IDs
 */
export function getTestnetNetworks(): string[] {
    return Object.entries(NETWORKS)
        .filter(([, config]) => config.isTestnet)
        .map(([id]) => id);
}

/**
 * Get all mainnet network IDs
 */
export function getMainnetNetworks(): string[] {
    return Object.entries(NETWORKS)
        .filter(([, config]) => !config.isTestnet)
        .map(([id]) => id);
}
