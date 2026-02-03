import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { Request, Response, NextFunction } from 'express';
import { createPaymentMiddleware } from './middleware';
import { networkManager } from '../networks';
import { paymentMiddleware } from '@x402/express';

// Mock dependencies
vi.mock('../networks', () => ({
    networkManager: {
        getNetwork: vi.fn(),
    },
}));

vi.mock('@x402/express', () => ({
    paymentMiddleware: vi.fn().mockReturnValue((req: Request, res: Response, next: NextFunction) => next()),
}));

vi.mock('@x402/core/server', () => ({
    x402ResourceServer: vi.fn(),
    HTTPFacilitatorClient: vi.fn(),
}));

vi.mock('@x402/evm/exact/server', () => ({
    registerExactEvmScheme: vi.fn(),
}));

describe('x402 Middleware', () => {
    const mockConfig = {
        routes: {
            'POST /agent/execute': {
                price: '$0.01',
                description: 'Agent Execution',
                mimeType: 'application/json',
            },
        },
        receiverAddress: '0xReceiver' as `0x${string}`,
    };

    beforeEach(() => {
        vi.clearAllMocks();
        (networkManager.getNetwork as any).mockReturnValue({
            name: 'test-network',
            caip2: 'eip155:123',
            facilitatorUrl: 'http://facilitator',
        });
    });

    it('should configure middleware correctly', () => {
        const middleware = createPaymentMiddleware(mockConfig);

        expect(paymentMiddleware).toHaveBeenCalledWith(
            expect.objectContaining({
                'POST /agent/execute': expect.objectContaining({
                    accepts: expect.arrayContaining([
                        expect.objectContaining({
                            price: '$0.01',
                            payTo: '0xReceiver',
                        }),
                    ]),
                }),
            }),
            expect.any(Object) // server instance
        );

        expect(middleware).toBeDefined();
    });
});
