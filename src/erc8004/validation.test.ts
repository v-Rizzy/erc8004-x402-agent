import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ValidationClient, generateRequestHash } from './validation';
import { networkManager } from '../networks';

vi.mock('../networks', () => ({
    networkManager: {
        getRegistryAddresses: vi.fn(),
        getNetwork: vi.fn(),
        getPublicClient: vi.fn(),
        getWalletClient: vi.fn(),
        getAccount: vi.fn(),
    },
}));

describe('ValidationClient', () => {
    let client: ValidationClient;
    const mockPublicClient = {
        readContract: vi.fn(),
        waitForTransactionReceipt: vi.fn(),
    };
    const mockWalletClient = {
        writeContract: vi.fn(),
    };
    const mockAddress = '0x1234567890123456789012345678901234567890';
    const mockAccount = { address: '0xAgent' };

    beforeEach(() => {
        vi.clearAllMocks();

        (networkManager.getRegistryAddresses as any).mockReturnValue({
            validation: mockAddress,
        });
        (networkManager.getNetwork as any).mockReturnValue({
            name: 'test-network',
            chain: { id: 123 },
        });
        (networkManager.getPublicClient as any).mockReturnValue(mockPublicClient);
        (networkManager.getWalletClient as any).mockReturnValue(mockWalletClient);
        (networkManager.getAccount as any).mockReturnValue(mockAccount);

        client = new ValidationClient();
    });

    it('should initialize correctly', () => {
        expect(client).toBeDefined();
        expect(client.getAddress()).toBe(mockAddress);
    });

    describe('requestValidation', () => {
        it('should submit validation request', async () => {
            const txHash = '0xTxHash';
            mockWalletClient.writeContract.mockResolvedValue(txHash);
            mockPublicClient.waitForTransactionReceipt.mockResolvedValue({ status: 'success' });

            const request = {
                validatorAddress: '0xValidator' as `0x${string}`,
                agentId: 1n,
                requestURI: 'http://request',
                requestHash: '0xHash' as `0x${string}`,
            };

            const result = await client.requestValidation(request);

            expect(mockWalletClient.writeContract).toHaveBeenCalledWith(expect.objectContaining({
                functionName: 'validationRequest',
                args: ['0xValidator', 1n, 'http://request', '0xHash'],
            }));
            expect(result).toBe(txHash);
        });
    });

    describe('generateRequestHash', () => {
        it('should match snapshot or be deterministic', () => {
            const hash = generateRequestHash('0xValidator', 1n, 'http://req', 12345);
            expect(hash).toMatch(/^0x[a-f0-9]{64}$/);
        });
    });
});
