import { Router } from "express";
import { agentExecutor } from "../agent/tasks";
import { simplePaymentMiddleware } from "../x402";
import { config } from "../config";

const router = Router();

// Define payment protection for high-value actions
// Using simpler per-route middleware or the config-based one.
// Here we apply it specifically to the execution endpoint.
const executePayment = simplePaymentMiddleware(
    config.x402ReceiverAddress,
    "$0.01",
    "Execute Agent Action"
);

/**
 * POST /agent/execute
 * 
 * Paid endpoint to execute agent tasks via natural language or structured intent.
 * Requires x402 payment headers.
 */
router.post("/execute", executePayment, async (req, res) => {
    try {
        const { prompt } = req.body;

        if (!prompt) {
            return res.status(400).json({ error: "Missing 'prompt' in body" });
        }

        const result = await agentExecutor.processMessage(prompt);

        res.json(result);
    } catch (error: any) {
        console.error("Agent execution error:", error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * POST /agent/chat
 * 
 * Free endpoint for simple conversational interaction or planning.
 * Does NOT execute paid transactions on-chain automatically without confirmation/payment.
 * (In this simple demo, we map it to the same executor but could restrict actions)
 */
router.post("/chat", async (req, res) => {
    try {
        const { prompt } = req.body;
        // Just parse intent, don't execute "write" operations if we wanted to be strict.
        // For now, let's just run it but maybe log it differently.
        const result = await agentExecutor.processMessage(prompt);
        res.json(result);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

export const agentRoutes: Router = router;
