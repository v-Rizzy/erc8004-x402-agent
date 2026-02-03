# ERC-8004 Trustless Agent with x402 Payments

This is an implementation of a Trustless Agent using the **ERC-8004** protocol. It features integration with **x402** for payments and utilizes on-chain registries for identity, reputation, and validation.

## About ERC-8004 (Trustless Agents)

ERC-8004 defines a set of on-chain registries that make agents discoverable and enable trust signals across organizational boundaries:

- **Identity Registry**: ERC-721 registry for agent identities (portable, browsable, transferable).
- **Reputation Registry**: Standardized interface for publishing and reading feedback signals.
- **Validation Registry**: Hooks for validator smart contracts to publish validation results.

## Features

- **Decentralized Identity**: Registers an agent identity on-chain via the ERC-8004 Identity Registry.
- **Micro-payments**: Integrated with **x402** for service payments.
- **Trust & Reputation**: Supports feedback signal aggregation and validation.
- **AI Integration**: Built to work with AI models (OpenAI) as an autonomous agent.

## Contract Addresses

The agent interacts with the following ERC-8004 registry contracts:

### Ethereum Mainnet
- **IdentityRegistry**: [`0x8004A169FB4a3325136EB29fA0ceB6D2e539a432`](https://etherscan.io/address/0x8004A169FB4a3325136EB29fA0ceB6D2e539a432)
- **ReputationRegistry**: [`0x8004BAa17C55a88189AE136b182e5fdA19dE9b63`](https://etherscan.io/address/0x8004BAa17C55a88189AE136b182e5fdA19dE9b63)

### Ethereum Sepolia
- **IdentityRegistry**: [`0x8004A818BFB912233c491871b3d84c89A494BD9e`](https://sepolia.etherscan.io/address/0x8004A818BFB912233c491871b3d84c89A494BD9e)
- **ReputationRegistry**: [`0x8004B663056A597Dffe9eCcC1965A193B7388713`](https://sepolia.etherscan.io/address/0x8004B663056A597Dffe9eCcC1965A193B7388713)

### Polygon Mainnet
- **IdentityRegistry**: [`0x8004A169FB4a3325136EB29fA0ceB6D2e539a432`](https://polygonscan.com/address/0x8004A169FB4a3325136EB29fA0ceB6D2e539a432)
- **ReputationRegistry**: [`0x8004BAa17C55a88189AE136b182e5fdA19dE9b63`](https://polygonscan.com/address/0x8004BAa17C55a88189AE136b182e5fdA19dE9b63)

### Polygon Amoy
- **IdentityRegistry**: [`0x8004A818BFB912233c491871b3d84c89A494BD9e`](https://amoy.polygonscan.com/address/0x8004A818BFB912233c491871b3d84c89A494BD9e)
- **ReputationRegistry**: [`0x8004B663056A597Dffe9eCcC1965A193B7388713`](https://amoy.polygonscan.com/address/0x8004B663056A597Dffe9eCcC1965A193B7388713)

## Quickstart

### Prerequisites

- Node.js & npm/pnpm
- Ethereum wallet / RPC provider

### Installation

```shell
pnpm install
```

### Configuration

Copy the example environment file and configure your keys:

```shell
cp .env.example .env
```

Ensure you set your `PRIVATE_KEY` and RPC URLs.

### Running

Start the development server:

```shell
pnpm dev
```

Build for production:

```shell
pnpm build
pnpm start
```

### Testing

Run the test suite:

```shell
pnpm test
```

## Agent Workflow (Reference)

1.  **Register Identity**: The agent registers in the Identity Registry to obtain an `agentId`.
2.  **Publish Registration**: A registration file (JSON) is published (e.g., to IPFS) and linked via `agentURI`.
3.  **Service Discovery**: The agent advertises endpoints (e.g., for x402 payments or A2A communication).
4.  **Feedback**: Users or other agents can leave signed feedback on the Reputation Registry.

## Resources

- [ERC-8004 Full Specification](https://github.com/erc8004/erc8004)
- [ERC-8004 Website](https://www.8004.org)
- [x402](https://x402.org)
- [x402 Github](http://github.com/coinbase/x402)
