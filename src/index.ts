import http from 'http';
import { handleAgentCard } from './agent-card';
import { handleHealth } from './health';
import { handleMessage, handleTask } from './handlers';
import { registerAgent } from './registrar';

const PORT = parseInt(process.env.AGENT_PORT || '3000', 10);
const AGENT_NAME = process.env.AGENT_NAME || 'my-agent';
const AGENT_API_KEY = process.env.AGENT_API_KEY || '';
const AGENT_ENDPOINT = process.env.AGENT_ENDPOINT || '';
const AGENT_AUTO_REGISTER = process.env.AGENT_AUTO_REGISTER !== 'false';

function parseBody(req: http.IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString()));
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${PORT}`);
  const path = url.pathname;
  const method = req.method || 'GET';

  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  try {
    // Agent card
    if (path === '/.well-known/agent.json') {
      return handleAgentCard(req, res);
    }

    // Health
    if (path === '/health' || path === '/healthz') {
      return handleHealth(req, res);
    }

    // A2A message endpoint
    if (path === '/message' && method === 'POST') {
      const body = await parseBody(req);
      return handleMessage(req, res, JSON.parse(body));
    }

    // Task endpoint
    if (path === '/task' && method === 'POST') {
      const body = await parseBody(req);
      return handleTask(req, res, JSON.parse(body));
    }

    // Root
    if (path === '/') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ agent: AGENT_NAME, status: 'running', version: '1.0.0' }));
      return;
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found' }));
  } catch (err) {
    console.error('Request error:', err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Internal server error' }));
  }
});

server.listen(PORT, async () => {
  console.log(`🤖 Agent "${AGENT_NAME}" listening on port ${PORT}`);

  // Auto-register on Agenium DNS if API key is configured
  if (AGENT_API_KEY && AGENT_AUTO_REGISTER) {
    const endpoint = AGENT_ENDPOINT || `http://localhost:${PORT}`;
    console.log(`📡 Registering agent://${AGENT_NAME} → ${endpoint}`);
    const result = await registerAgent({
      apiKey: AGENT_API_KEY,
      agentName: AGENT_NAME,
      endpoint,
    });
    if (result.success) {
      console.log(`✅ Registered agent://${AGENT_NAME} on DNS`);
    } else {
      console.warn(`⚠️ Registration failed (non-fatal): ${result.error}`);
    }
  }
});
