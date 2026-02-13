import http from 'http';

const AGENT_NAME = process.env.AGENT_NAME || 'my-agent';
const AGENT_DOMAIN = process.env.AGENT_DOMAIN || 'my-agent.agent';
const AGENT_DESCRIPTION = process.env.AGENT_DESCRIPTION || 'A self-hosted A2A agent';
const AGENT_URL = process.env.AGENT_URL || `https://${AGENT_DOMAIN}`;

export function getAgentCard() {
  return {
    name: AGENT_NAME,
    description: AGENT_DESCRIPTION,
    url: AGENT_URL,
    version: '1.0.0',
    protocol: 'agent://',
    capabilities: ['message', 'task'],
    authentication: {
      type: 'none',
      required: false,
    },
    endpoints: {
      message: '/message',
      task: '/task',
      health: '/health',
    },
    skills: [
      {
        id: 'echo',
        name: 'Echo',
        description: 'Echoes back the received message',
      },
    ],
  };
}

export function handleAgentCard(_req: http.IncomingMessage, res: http.ServerResponse) {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(getAgentCard(), null, 2));
}
