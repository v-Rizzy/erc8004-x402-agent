import { getContract, PublicClient, WalletClient, keccak256, toHex } from "viem";
import { networkManager } from "../networks";
import { ValidationRegistryABI } from "./abis";
import type {
    ValidationRequest,
    ValidationResponse,
    ValidationStatus,
    ValidationSummary,
} from "./types";

/**
 * Validation Registry client for ERC-8004 validation system
 *
 * Provides functions for:
 * - Requesting validation from validators
 * - Submitting validation responses
 * - Checking validation status
 * - Aggregating validation summaries
 */
export class ValidationClient {
    private publicClient: PublicClient;
    private walletClient: WalletClient;
    private readonly address: `0x${string}`;

    constructor() {
        const registries = networkManager.getRegistryAddresses();

        if (
            !registries.validation ||
            registries.validation === "0x0000000000000000000000000000000000000000"
        ) {
            throw new Error(
                `Validation Registry not yet deployed on ${networkManager.getNetwork().name}`
            );
        }

        this.address = registries.validation;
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
     * Request validation for an agent
     *
     * @param request - Validation request parameters
     * @returns Transaction hash
     */
    async requestValidation(request: ValidationRequest): Promise<`0x${string}`> {
        const account = networkManager.getAccount();

        const txHash = await this.walletClient.writeContract({
            address: this.address,
            abi: ValidationRegistryABI,
            functionName: "validationRequest",
            args: [
                request.validatorAddress,
                request.agentId,
                request.requestURI,
                request.requestHash,
            ],
            account,
            chain: networkManager.getNetwork().chain,
        });

        await this.publicClient.waitForTransactionReceipt({ hash: txHash });

        console.log(`✓ Validation requested from ${request.validatorAddress}`);

        return txHash;
    }

    /**
     * Submit a validation response (called by validator)
     *
     * @param response - Validation response
     * @returns Transaction hash
     */
    async submitResponse(response: ValidationResponse): Promise<`0x${string}`> {
        const account = networkManager.getAccount();

        const txHash = await this.walletClient.writeContract({
            address: this.address,
            abi: ValidationRegistryABI,
            functionName: "validationResponse",
            args: [
                response.requestHash,
                response.response,
                response.responseURI || "",
                response.responseHash || "0x0000000000000000000000000000000000000000000000000000000000000000",
                response.tag || "",
            ],
            account,
            chain: networkManager.getNetwork().chain,
        });

        await this.publicClient.waitForTransactionReceipt({ hash: txHash });

        console.log(`✓ Validation response submitted: ${response.response}/100`);

        return txHash;
    }

    /**
     * Get validation status by request hash
     */
    async getValidationStatus(requestHash: `0x${string}`): Promise<ValidationStatus> {
        const result = await this.publicClient.readContract({
            address: this.address,
            abi: ValidationRegistryABI,
            functionName: "getValidationStatus",
            args: [requestHash],
        });

        const [validatorAddress, agentId, response, responseHash, tag, lastUpdate] = result as [
            `0x${string}`,
            bigint,
            number,
            `0x${string}`,
            string,
            bigint
        ];

        return {
            validatorAddress,
            agentId,
            response,
            responseHash,
            tag,
            lastUpdate,
        };
    }

    /**
     * Get validation summary for an agent
     *
     * @param agentId - Agent ID
     * @param validatorAddresses - Validators to include
     * @param tag - Filter by tag
     */
    async getSummary(
        agentId: bigint,
        validatorAddresses: `0x${string}`[],
        tag: string = ""
    ): Promise<ValidationSummary> {
        const result = await this.publicClient.readContract({
            address: this.address,
            abi: ValidationRegistryABI,
            functionName: "getSummary",
            args: [agentId, validatorAddresses, tag],
        });

        const [count, avgResponse] = result as [bigint, number];

        return {
            count,
            avgResponse,
        };
    }

    /**
     * Get all validation request hashes for an agent
     */
    async getAgentValidations(agentId: bigint): Promise<`0x${string}`[]> {
        return this.publicClient.readContract({
            address: this.address,
            abi: ValidationRegistryABI,
            functionName: "getAgentValidations",
            args: [agentId],
        }) as Promise<`0x${string}`[]>;
    }

    /**
     * Get all validation requests assigned to a validator
     */
    async getValidatorRequests(validatorAddress: `0x${string}`): Promise<`0x${string}`[]> {
        return this.publicClient.readContract({
            address: this.address,
            abi: ValidationRegistryABI,
            functionName: "getValidatorRequests",
            args: [validatorAddress],
        }) as Promise<`0x${string}`[]>;
    }

    /**
     * Get contract version
     */
    async getVersion(): Promise<string> {
        return this.publicClient.readContract({
            address: this.address,
            abi: ValidationRegistryABI,
            functionName: "getVersion",
        }) as Promise<string>;
    }
}

/**
 * Generate a deterministic request hash from request parameters
 */
export function generateRequestHash(
    validatorAddress: `0x${string}`,
    agentId: bigint,
    requestURI: string,
    nonce?: number
): `0x${string}` {
    const data = JSON.stringify({
        validator: validatorAddress,
        agentId: agentId.toString(),
        requestURI,
        nonce: nonce || Date.now(),
    });

    return keccak256(toHex(data));
}

/**
 * Create a validation client for the current network
 */
export function createValidationClient(): ValidationClient {
    return new ValidationClient();
}
