import dotenv from "dotenv";
dotenv.config();

/**
 * Application configuration loaded from environment variables
 */
export const config = {
    // Network
    network: process.env.NETWORK || "ethereum-sepolia",

    // Agent wallet
    agentPrivateKey: process.env.AGENT_PRIVATE_KEY as `0x${string}`,

    // x402 Payment
    x402ReceiverAddress: process.env.X402_RECEIVER_ADDRESS as `0x${string}`,
    x402FacilitatorUrl: process.env.X402_FACILITATOR_URL || "https://x402.org/facilitator",

    // Gemini AI
    geminiApiKey: process.env.GEMINI_API_KEY || "",

    // Server
    port: Number(process.env.PORT || 3000),

    // Optional custom RPC URLs
    rpcUrls: {
        ethereum: process.env.ETHEREUM_RPC_URL,
        polygon: process.env.POLYGON_RPC_URL,
        base: process.env.BASE_RPC_URL,
    },
} as const;

/**
 * Validate required configuration on startup
 */
export function validateConfig(): void {
    const required = [
        ["AGENT_PRIVATE_KEY", config.agentPrivateKey],
        ["X402_RECEIVER_ADDRESS", config.x402ReceiverAddress],
    ];

    const missing = required.filter(([, value]) => !value).map(([name]) => name);

    if (missing.length > 0) {
        throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
    }

    if (!config.agentPrivateKey?.startsWith("0x")) {
        throw new Error("AGENT_PRIVATE_KEY must be a hex string starting with 0x");
    }

    if (!config.x402ReceiverAddress?.startsWith("0x")) {
        throw new Error("X402_RECEIVER_ADDRESS must be a hex address starting with 0x");
    }
}
