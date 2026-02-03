/**
 * Payment handshake logging utilities
 *
 * Provides detailed logging of the x402 payment flow for debugging
 */

const LOG_PREFIX = "[x402]";

/**
 * Log payment handshake step
 */
export function logPaymentHandshake(message: string, data?: Record<string, unknown>): void {
    console.log(`${LOG_PREFIX} → ${message}`);
    if (data) {
        Object.entries(data).forEach(([key, value]) => {
            console.log(`${LOG_PREFIX}   ${key}: ${value}`);
        });
    }
}

/**
 * Log 402 challenge received
 */
export function logPaymentChallenge(requirements: {
    price: string;
    network: string;
    payTo: string;
}): void {
    console.log(`${LOG_PREFIX} ◆ Payment required (HTTP 402)`);
    console.log(`${LOG_PREFIX}   Price: ${requirements.price}`);
    console.log(`${LOG_PREFIX}   Network: ${requirements.network}`);
    console.log(`${LOG_PREFIX}   Pay to: ${requirements.payTo}`);
}

/**
 * Log payment authorization sent
 */
export function logPaymentAuth(data: {
    from: string;
    amount: string;
    network: string;
}): void {
    console.log(`${LOG_PREFIX} ⬆ Sending payment authorization`);
    console.log(`${LOG_PREFIX}   From: ${data.from}`);
    console.log(`${LOG_PREFIX}   Amount: ${data.amount}`);
    console.log(`${LOG_PREFIX}   Network: ${data.network}`);
}

/**
 * Log successful payment settlement
 */
export function logPaymentSuccess(data: {
    txHash?: string;
    amount?: string;
    network?: string;
}): void {
    console.log(`${LOG_PREFIX} ✓ Payment settled successfully`);
    if (data.txHash) {
        console.log(`${LOG_PREFIX}   TX Hash: ${data.txHash}`);
    }
    if (data.amount) {
        console.log(`${LOG_PREFIX}   Amount: ${data.amount}`);
    }
    if (data.network) {
        console.log(`${LOG_PREFIX}   Network: ${data.network}`);
    }
}

/**
 * Log payment error
 */
export function logPaymentError(error: unknown): void {
    console.error(`${LOG_PREFIX} ✗ Payment failed`);
    if (error instanceof Error) {
        console.error(`${LOG_PREFIX}   Error: ${error.message}`);
    } else {
        console.error(`${LOG_PREFIX}   Error: ${String(error)}`);
    }
}

/**
 * Log payment flow summary (for debugging)
 */
export function logPaymentSummary(data: {
    url: string;
    method: string;
    settled: boolean;
    txHash?: string;
    duration?: number;
}): void {
    console.log(`${LOG_PREFIX} ────────────────────────────────`);
    console.log(`${LOG_PREFIX} Payment Flow Summary`);
    console.log(`${LOG_PREFIX}   Request: ${data.method} ${data.url}`);
    console.log(`${LOG_PREFIX}   Settled: ${data.settled ? "Yes" : "No"}`);
    if (data.txHash) {
        console.log(`${LOG_PREFIX}   TX: ${data.txHash}`);
    }
    if (data.duration) {
        console.log(`${LOG_PREFIX}   Duration: ${data.duration}ms`);
    }
    console.log(`${LOG_PREFIX} ────────────────────────────────`);
}
