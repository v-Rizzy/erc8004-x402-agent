import express from "express";
import cors from "cors";
import { config, validateConfig } from "./config";
import { networkManager } from "./networks";
import { agentRoutes } from "./routes/agent";
import { networkRoutes } from "./routes/networks";

// Validate environment on startup
try {
    validateConfig();
} catch (error: any) {
    console.error("Configuration Error:", error.message);
    process.exit(1);
}

// Initialize Network Manager
try {
    networkManager.initialize(config.network, config.agentPrivateKey);
} catch (error: any) {
    console.error("Network Initialization Error:", error.message);
    // Don't exit here, might just be an invalid default network, allow switching
}

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/agent", agentRoutes);
app.use("/networks", networkRoutes);

// Health Check
app.get("/health", (req, res) => {
    res.json({
        status: "ok",
        network: networkManager.getNetwork().name,
        wallet: networkManager.getAccount().address
    });
});

// Start Server
app.listen(config.port, () => {
    console.log(`
  🚀 ERC-8004 Agent Server is running!
  
  • URL: http://localhost:${config.port}
  • Network: ${networkManager.getNetwork().name}
  • Agent Wallet: ${networkManager.getAccount().address}
  • x402 Receiver: ${config.x402ReceiverAddress}
  
  Endpoints:
  • GET  /health          - Check status
  • POST /agent/execute   - Paid task execution (x402)
  • POST /agent/chat      - Free chat interface
  • POST /networks/switch - Switch active network
  `);
});
