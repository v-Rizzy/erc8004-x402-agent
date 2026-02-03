/**
 * ERC-8004 Type Definitions
 *
 * Based on the ERC-8004 specification for Trustless Agents
 * https://eips.ethereum.org/EIPS/eip-8004
 */

/**
 * Service types supported by ERC-8004 agents
 */
export type ServiceType = "A2A" | "MCP" | "web" | "ENS" | "DID" | "email" | "OASF";

/**
 * Trust signal types an agent can support
 */
export type TrustType = "reputation" | "crypto-economic" | "tee-attestation";

/**
 * Agent service endpoint
 */
export interface AgentService {
    /** Service type */
    name: ServiceType;
    /** Service endpoint URL */
    endpoint: string;
    /** Optional version string */
    version?: string;
}

/**
 * On-chain registration entry (links agent to registry)
 */
export interface RegistrationEntry {
    /** Agent ID in the registry */
    agentId: number;
    /** Full agent registry identifier (e.g., "eip155:1:0x...") */
    agentRegistry: string;
}

/**
 * Agent Registration File (JSON at agentURI)
 *
 * This is the off-chain metadata that describes an agent.
 * Referenced by the tokenURI of the agent identity NFT.
 */
export interface AgentRegistration {
    /** Schema type identifier */
    type: "https://eips.ethereum.org/EIPS/eip-8004#registration-v1";
    /** Human-readable name (for NFT display) */
    name: string;
    /** Description of the agent */
    description: string;
    /** Image URL (for NFT display) */
    image: string;
    /** List of service endpoints */
    services: AgentService[];
    /** Whether this agent supports x402 payments */
    x402Support: boolean;
    /** Whether this agent is currently active */
    active: boolean;
    /** On-chain registry entries */
    registrations: RegistrationEntry[];
    /** Supported trust signal types */
    supportedTrust?: TrustType[];
    /** Optional additional attributes */
    attributes?: Array<{ trait_type: string; value: string | number }>;
}

/**
 * Feedback Entry (from ReputationRegistry)
 */
export interface FeedbackEntry {
    /** Agent ID the feedback is for */
    agentId: bigint;
    /** Address that gave the feedback */
    clientAddress: `0x${string}`;
    /** Index of this feedback from the client */
    feedbackIndex: bigint;
    /** Numeric value (signed, scaled by valueDecimals) */
    value: bigint;
    /** Decimal places for the value */
    valueDecimals: number;
    /** Primary tag/category */
    tag1: string;
    /** Secondary tag */
    tag2: string;
    /** Whether feedback has been revoked */
    isRevoked: boolean;
}

/**
 * Reputation Summary (aggregated from feedback)
 */
export interface ReputationSummary {
    /** Number of feedback entries */
    count: bigint;
    /** Sum/average of values (scaled) */
    summaryValue: bigint;
    /** Decimal places for the summary value */
    summaryValueDecimals: number;
}

/**
 * Parameters for giving feedback
 */
export interface GiveFeedbackParams {
    /** Agent ID to give feedback for */
    agentId: bigint;
    /** Numeric value (-100 to 100 typical, or any scale) */
    value: number;
    /** Decimal places (0 for integers, 2 for percentages) */
    valueDecimals?: number;
    /** Primary tag (e.g., "quality", "speed", "accuracy") */
    tag1?: string;
    /** Secondary tag */
    tag2?: string;
    /** Endpoint that was used */
    endpoint?: string;
    /** URL to off-chain feedback details */
    feedbackURI?: string;
    /** Hash of the off-chain feedback file */
    feedbackHash?: `0x${string}`;
}

/**
 * Validation Request (from ValidationRegistry)
 */
export interface ValidationRequest {
    /** Validator address to request validation from */
    validatorAddress: `0x${string}`;
    /** Agent ID to validate */
    agentId: bigint;
    /** URL to validation request details */
    requestURI: string;
    /** Hash of the request (used as unique identifier) */
    requestHash: `0x${string}`;
}

/**
 * Validation Response
 */
export interface ValidationResponse {
    /** Hash of the original request */
    requestHash: `0x${string}`;
    /** Response value (0-100, where 100 is fully validated) */
    response: number;
    /** URL to validation response details */
    responseURI?: string;
    /** Hash of the response details */
    responseHash?: `0x${string}`;
    /** Tag/category for the validation */
    tag?: string;
}

/**
 * Validation Status (full state from contract)
 */
export interface ValidationStatus {
    /** Validator address */
    validatorAddress: `0x${string}`;
    /** Agent ID */
    agentId: bigint;
    /** Response value (0-100) */
    response: number;
    /** Response details hash */
    responseHash: `0x${string}`;
    /** Validation tag */
    tag: string;
    /** Last update timestamp */
    lastUpdate: bigint;
}

/**
 * Validation Summary (aggregated)
 */
export interface ValidationSummary {
    /** Number of validations */
    count: bigint;
    /** Average response value */
    avgResponse: number;
}

/**
 * Parameters for registering a new agent
 */
export interface RegisterAgentParams {
    /** Agent URI (points to registration JSON) */
    agentURI?: string;
    /** Optional initial metadata entries */
    metadata?: Array<{
        metadataKey: string;
        metadataValue: `0x${string}`;
    }>;
}

/**
 * Agent Info (combined on-chain + off-chain data)
 */
export interface AgentInfo {
    /** On-chain agent ID */
    agentId: bigint;
    /** Owner address */
    owner: `0x${string}`;
    /** Agent wallet address */
    wallet: `0x${string}`;
    /** Agent URI */
    uri: string;
    /** Off-chain registration data (if fetched) */
    registration?: AgentRegistration;
}

/**
 * Calculate the real value from a value + decimals pair
 */
export function decodeValue(value: bigint, decimals: number): number {
    return Number(value) / Math.pow(10, decimals);
}

/**
 * Encode a number to value + decimals for on-chain storage
 */
export function encodeValue(
    value: number,
    decimals: number = 2
): { value: bigint; decimals: number } {
    const scaled = Math.round(value * Math.pow(10, decimals));
    return {
        value: BigInt(scaled),
        decimals,
    };
}
