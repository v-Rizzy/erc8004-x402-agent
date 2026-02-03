import { createHash } from "node:crypto";

/**
 * Generate a deterministic task ID (or validation request hash)
 * Consistent with x402-cre-price-alerts pattern
 */
export function generateTaskId(params: Record<string, unknown>): string {
    const hash = createHash("sha256");
    // Sort keys for consistency
    const canonicalString = JSON.stringify(params, Object.keys(params).sort());
    hash.update(canonicalString);
    return `0x${hash.digest("hex")}`;
}

/**
 * Format a reputation value (bigint scaled) into a display string
 */
export function formatReputation(value: bigint, decimals: number): string {
    const num = Number(value) / Math.pow(10, decimals);
    return num.toFixed(2);
}

/**
 * Simple delay helper
 */
export const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
