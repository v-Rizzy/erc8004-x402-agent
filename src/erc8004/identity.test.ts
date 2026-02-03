import { describe, it, expect, vi, beforeEach } from 'vitest';
import { IdentityClient } from './identity';
import { networkManager } from '../networks';

// Mock network manager
vi.mock('../networks', () => ({
    networkManager: {
        getRegistryAddresses: vi.fn(),
        getNetwork: vi.fn(),
        getPublicClient: vi.fn(),
        getWalletClient: vi.fn(),
        getAccount: vi.fn(),
    },
}));

describe('IdentityClient', () => {
    let client: IdentityClient;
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

        // Setup default mocks
        (networkManager.getRegistryAddresses as any).mockReturnValue({
            identity: mockAddress,
        });
        (networkManager.getNetwork as any).mockReturnValue({
            name: 'test-network',
            chain: { id: 123 },
        });
        (networkManager.getPublicClient as any).mockReturnValue(mockPublicClient);
        (networkManager.getWalletClient as any).mockReturnValue(mockWalletClient);
        (networkManager.getAccount as any).mockReturnValue(mockAccount);

        client = new IdentityClient();
    });

    it('should initialize correctly', () => {
        expect(client).toBeDefined();
        expect(client.getAddress()).toBe(mockAddress);
    });

    it('should throw if registry not deployed', () => {
        (networkManager.getRegistryAddresses as any).mockReturnValue({
            identity: '0x0000000000000000000000000000000000000000',
        });
        expect(() => new IdentityClient()).toThrow(/not yet deployed/);
    });

    describe('registerAgent', () => {
        it('should register agent with URI and metadata', async () => {
            const txHash = '0xTxHash';
            mockWalletClient.writeContract.mockResolvedValue(txHash);
            mockPublicClient.waitForTransactionReceipt.mockResolvedValue({ status: 'success' });

            const result = await client.registerAgent({
                agentURI: 'ipfs://base',
                metadata: [{ metadataKey: 'test', metadataValue: '0x123' }],
            });

            expect(mockWalletClient.writeContract).toHaveBeenCalledWith(expect.objectContaining({
                functionName: 'register',
                args: ['ipfs://base', [{ metadataKey: 'test', metadataValue: '0x123' }]],
            }));
            expect(result.txHash).toBe(txHash);
        });

        it('should register agent with minimal params', async () => {
            const txHash = '0xTxHash';
            mockWalletClient.writeContract.mockResolvedValue(txHash);
            mockPublicClient.waitForTransactionReceipt.mockResolvedValue({ status: 'success' });

            await client.registerAgent();

            expect(mockWalletClient.writeContract).toHaveBeenCalledWith(expect.objectContaining({
                functionName: 'register',
                args: [],
            }));
        });
    });

    describe('getAgentInfo', () => {
        it('should fetch all agent info', async () => {
            mockPublicClient.readContract.mockImplementation(({ functionName }) => {
                if (functionName === 'ownerOf') return Promise.resolve('0xOwner');
                if (functionName === 'getAgentWallet') return Promise.resolve('0xWallet');
                if (functionName === 'tokenURI') return Promise.resolve('http://metadata');
                return Promise.resolve(undefined);
            });

            const info = await client.getAgentInfo(1n);

            expect(info).toEqual({
                agentId: 1n,
                owner: '0xOwner',
                wallet: '0xWallet',
                uri: 'http://metadata',
            });
        });
    });
});
