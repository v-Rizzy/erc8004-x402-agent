import { wrapFetchWithPayment } from "@x402/fetch";
import { x402Client } from "@x402/core/client";
import { registerExactEvmScheme } from "@x402/evm/exact/client";
import { privateKeyToAccount } from "viem/accounts";
import { logPaymentHandshake, logPaymentSuccess, logPaymentError } from "./logger";

/**
 * Response from a paid API call with settlement details
 */
export interface PaidResponse<T> {
    data: T;
    settlementTxHash?: string;
    paymentDetails?: {
        amount: string;
        network: string;
        facilitator: string;
    };
}

/**
 * Create an x402 payment-enabled fetch client
 *
 * This wraps the native fetch with automatic payment handling:
 * 1. Makes initial request
 * 2. If 402 received, extracts payment requirements
 * 3. Signs and submits payment
 * 4. Retries request with payment proof
 *
 * @param privateKey - Agent wallet private key for signing payments
 */
export function createX402Client(privateKey: `0x${string}`) {
    const signer = privateKeyToAccount(privateKey);
    const client = new x402Client();
    registerExactEvmScheme(client, { signer });

    const fetchWithPayment = wrapFetchWithPayment(fetch, client);

    console.log(`✓ x402 client initialized for wallet: ${signer.address}`);

    return fetchWithPayment;
}

/**
 * Make a paid API request with detailed logging
 *
 * @param url - URL to request
 * @param options - Fetch options
 * @param privateKey - Agent wallet private key
 */
export async function makePaidRequest<T>(
    url: string,
    options: RequestInit,
    privateKey: `0x${string}`
): Promise<PaidResponse<T>> {
    const fetchWithPayment = createX402Client(privateKey);

    logPaymentHandshake("Starting x402 payment flow", { url, method: options.method });

    try {
        const response = await fetchWithPayment(url, options);

        // Extract settlement details from response headers
        const settlementTxHash = response.headers.get("x-settlement-tx") || undefined;
        const paymentAmount = response.headers.get("x-payment-amount") || undefined;
        const paymentNetwork = response.headers.get("x-payment-network") || undefined;

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Request failed (${response.status}): ${errorText}`);
        }

        const data = (await response.json()) as T;

        if (settlementTxHash) {
            logPaymentSuccess({
                txHash: settlementTxHash,
                amount: paymentAmount,
                network: paymentNetwork,
            });
        }

        return {
            data,
            settlementTxHash,
            paymentDetails: paymentAmount
                ? {
                    amount: paymentAmount,
                    network: paymentNetwork || "unknown",
                    facilitator: "x402.org",
                }
                : undefined,
        };
    } catch (error) {
        logPaymentError(error);
        throw error;
    }
}

/**
 * Create a typed API client for making paid requests
 */
export function createPaidApiClient(baseUrl: string, privateKey: `0x${string}`) {
    const fetchWithPayment = createX402Client(privateKey);

    return {
        /**
         * Make a paid POST request
         */
        async post<T>(path: string, body: unknown): Promise<PaidResponse<T>> {
            const response = await fetchWithPayment(`${baseUrl}${path}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });

            const settlementTxHash = response.headers.get("x-settlement-tx") || undefined;

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`POST ${path} failed (${response.status}): ${errorText}`);
            }

            const data = (await response.json()) as T;

            return { data, settlementTxHash };
        },

        /**
         * Make a paid GET request
         */
        async get<T>(path: string): Promise<PaidResponse<T>> {
            const response = await fetchWithPayment(`${baseUrl}${path}`, {
                method: "GET",
            });

            const settlementTxHash = response.headers.get("x-settlement-tx") || undefined;

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`GET ${path} failed (${response.status}): ${errorText}`);
            }

            const data = (await response.json()) as T;

            return { data, settlementTxHash };
        },
    };
}
