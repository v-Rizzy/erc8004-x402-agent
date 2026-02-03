import { Request, Response, NextFunction, RequestHandler } from "express";
import { paymentMiddleware as x402PaymentMiddleware } from "@x402/express";
import { x402ResourceServer, HTTPFacilitatorClient } from "@x402/core/server";
import { registerExactEvmScheme } from "@x402/evm/exact/server";
import { networkManager } from "../networks";

/**
 * Payment route configuration
 */
export interface PaymentRoute {
    /** Price in USD (e.g., "$0.01") */
    price: string;
    /** Description for the payment */
    description: string;
    /** MIME type of the response */
    mimeType?: string;
}

/**
 * Payment middleware configuration
 */
export interface PaymentMiddlewareConfig {
    /** Map of route patterns to payment configs */
    routes: Record<string, PaymentRoute>;
    /** Receiver address for payments */
    receiverAddress: `0x${string}`;
    /** Custom facilitator URL (optional) */
    facilitatorUrl?: string;
}

/**
 * Create x402 payment middleware for Express
 *
 * This middleware intercepts requests to payment-protected routes and:
 * 1. Returns 402 with payment requirements if no payment provided
 * 2. Verifies payment and settles via facilitator
 * 3. Allows request to proceed if payment is valid
 *
 * @param config - Payment middleware configuration
 */
export function createPaymentMiddleware(config: PaymentMiddlewareConfig): RequestHandler {
    const network = networkManager.getNetwork();

    const facilitatorClient = new HTTPFacilitatorClient({
        url: config.facilitatorUrl || network.facilitatorUrl,
    });

    const server = new x402ResourceServer(facilitatorClient);
    registerExactEvmScheme(server);

    // Build route configuration for x402 middleware
    const routeConfig: Record<string, { accepts: any[]; description: string; mimeType: string }> = {};

    for (const [route, routePayment] of Object.entries(config.routes)) {
        routeConfig[route] = {
            accepts: [
                {
                    scheme: "exact",
                    price: routePayment.price,
                    network: network.caip2,
                    payTo: config.receiverAddress,
                },
            ],
            description: routePayment.description,
            mimeType: routePayment.mimeType || "application/json",
        };
    }

    console.log(`✓ Payment middleware configured for ${Object.keys(config.routes).length} routes`);
    console.log(`  Network: ${network.name} (${network.caip2})`);
    console.log(`  Receiver: ${config.receiverAddress}`);
    console.log(`  Routes:`);
    for (const [route, payment] of Object.entries(config.routes)) {
        console.log(`    ${route}: ${payment.price}`);
    }

    return x402PaymentMiddleware(routeConfig, server);
}

/**
 * Simple payment middleware for a single route
 *
 * @param receiverAddress - Address to receive payments
 * @param price - Price in USD (e.g., "$0.01")
 * @param description - Description for the payment
 */
export function simplePaymentMiddleware(
    receiverAddress: `0x${string}`,
    price: string = "$0.01",
    description: string = "API access"
): RequestHandler {
    const network = networkManager.getNetwork();

    const facilitatorClient = new HTTPFacilitatorClient({
        url: network.facilitatorUrl,
    });

    const server = new x402ResourceServer(facilitatorClient);
    registerExactEvmScheme(server);

    // This middleware applies to all requests that use it
    return (req: Request, res: Response, next: NextFunction) => {
        const routePattern = `${req.method} ${req.path}`;

        const middleware = x402PaymentMiddleware(
            {
                [routePattern]: {
                    accepts: [
                        {
                            scheme: "exact",
                            price,
                            network: network.caip2,
                            payTo: receiverAddress,
                        },
                    ],
                    description,
                    mimeType: "application/json",
                },
            } as any,
            server
        );

        return middleware(req, res, next);
    };
}


