/**
 * ERC-8004 ValidationRegistry ABI
 *
 * Key functions:
 * - validationRequest(): Request validation for an agent
 * - validationResponse(): Validator submits a response
 * - getValidationStatus(): Get status of a validation request
 * - getSummary(): Get aggregated validation summary
 * - getAgentValidations(): Get all validations for an agent
 * - getValidatorRequests(): Get all requests for a validator
 */
export const ValidationRegistryABI = [
    // Validation request
    {
        inputs: [
            { internalType: "address", name: "validatorAddress", type: "address" },
            { internalType: "uint256", name: "agentId", type: "uint256" },
            { internalType: "string", name: "requestURI", type: "string" },
            { internalType: "bytes32", name: "requestHash", type: "bytes32" },
        ],
        name: "validationRequest",
        outputs: [],
        stateMutability: "nonpayable",
        type: "function",
    },

    // Validation response
    {
        inputs: [
            { internalType: "bytes32", name: "requestHash", type: "bytes32" },
            { internalType: "uint8", name: "response", type: "uint8" },
            { internalType: "string", name: "responseURI", type: "string" },
            { internalType: "bytes32", name: "responseHash", type: "bytes32" },
            { internalType: "string", name: "tag", type: "string" },
        ],
        name: "validationResponse",
        outputs: [],
        stateMutability: "nonpayable",
        type: "function",
    },

    // Get validation status
    {
        inputs: [{ internalType: "bytes32", name: "requestHash", type: "bytes32" }],
        name: "getValidationStatus",
        outputs: [
            { internalType: "address", name: "validatorAddress", type: "address" },
            { internalType: "uint256", name: "agentId", type: "uint256" },
            { internalType: "uint8", name: "response", type: "uint8" },
            { internalType: "bytes32", name: "responseHash", type: "bytes32" },
            { internalType: "string", name: "tag", type: "string" },
            { internalType: "uint256", name: "lastUpdate", type: "uint256" },
        ],
        stateMutability: "view",
        type: "function",
    },

    // Get summary for an agent
    {
        inputs: [
            { internalType: "uint256", name: "agentId", type: "uint256" },
            { internalType: "address[]", name: "validatorAddresses", type: "address[]" },
            { internalType: "string", name: "tag", type: "string" },
        ],
        name: "getSummary",
        outputs: [
            { internalType: "uint64", name: "count", type: "uint64" },
            { internalType: "uint8", name: "avgResponse", type: "uint8" },
        ],
        stateMutability: "view",
        type: "function",
    },

    // Get all validations for an agent
    {
        inputs: [{ internalType: "uint256", name: "agentId", type: "uint256" }],
        name: "getAgentValidations",
        outputs: [{ internalType: "bytes32[]", name: "", type: "bytes32[]" }],
        stateMutability: "view",
        type: "function",
    },

    // Get all requests for a validator
    {
        inputs: [{ internalType: "address", name: "validatorAddress", type: "address" }],
        name: "getValidatorRequests",
        outputs: [{ internalType: "bytes32[]", name: "", type: "bytes32[]" }],
        stateMutability: "view",
        type: "function",
    },

    // Get identity registry reference
    {
        inputs: [],
        name: "getIdentityRegistry",
        outputs: [{ internalType: "address", name: "", type: "address" }],
        stateMutability: "view",
        type: "function",
    },

    // Version
    {
        inputs: [],
        name: "getVersion",
        outputs: [{ internalType: "string", name: "", type: "string" }],
        stateMutability: "pure",
        type: "function",
    },

    // Events
    {
        anonymous: false,
        inputs: [
            { indexed: true, internalType: "address", name: "validatorAddress", type: "address" },
            { indexed: true, internalType: "uint256", name: "agentId", type: "uint256" },
            { indexed: false, internalType: "string", name: "requestURI", type: "string" },
            { indexed: true, internalType: "bytes32", name: "requestHash", type: "bytes32" },
        ],
        name: "ValidationRequest",
        type: "event",
    },
    {
        anonymous: false,
        inputs: [
            { indexed: true, internalType: "address", name: "validatorAddress", type: "address" },
            { indexed: true, internalType: "uint256", name: "agentId", type: "uint256" },
            { indexed: true, internalType: "bytes32", name: "requestHash", type: "bytes32" },
            { indexed: false, internalType: "uint8", name: "response", type: "uint8" },
            { indexed: false, internalType: "string", name: "responseURI", type: "string" },
            { indexed: false, internalType: "bytes32", name: "responseHash", type: "bytes32" },
            { indexed: false, internalType: "string", name: "tag", type: "string" },
        ],
        name: "ValidationResponse",
        type: "event",
    },
] as const;
