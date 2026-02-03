import { Router } from "express";
import { getAvailableNetworks, getNetwork, networkManager } from "../networks";

const router = Router();

/**
 * GET /networks
 * List available networks
 */
router.get("/", (req, res) => {
    res.json({
        current: networkManager.getNetwork().id,
        available: getAvailableNetworks()
    });
});

/**
 * POST /networks/switch
 * Switch the active network for the agent
 */
router.post("/switch", (req, res) => {
    const { networkId } = req.body;
    if (!networkId) return res.status(400).json({ error: "Missing networkId" });

    try {
        // We also need the private key to re-initialize; this is a stateful backend demo.
        // In a stateless scalable app, context comes per request.
        // For this agent session:
        // We assume the same private key is used across networks for this agent instance.
        const pk = networkManager.getAccount().address ?
            (process.env.AGENT_PRIVATE_KEY as `0x${string}`) :
            undefined;

        if (!pk) {
            return res.status(500).json({ error: "Agent wallet not configured properly" });
        }

        networkManager.initialize(networkId, pk);

        res.json({
            success: true,
            network: networkManager.getNetwork().name,
            registries: networkManager.getRegistryAddresses()
        });
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

export const networkRoutes: Router = router;
