/**
 * Agent domain registration for Docker-based agents.
 *
 * Auto-registers on the Agenium DNS system using AGENT_API_KEY env var.
 */

import crypto from 'crypto';
import http from 'http';

const API_KEY_PATTERN = /^dom_[0-9a-fA-F]{64}$/;

function computeSignature(apiKey: string, method: string, path: string, timestamp: string, body: string = ''): string {
  const message = `${method}${path}${timestamp}${body}`;
  return crypto.createHmac('sha256', apiKey).update(message).digest('hex');
}

export interface RegistrationOptions {
  apiKey: string;
  agentName: string;
  endpoint: string;
  dnsServer?: string;
  dnsPort?: number;
  description?: string;
  capabilities?: string[];
  ttl?: number;
}

export async function registerAgent(opts: RegistrationOptions): Promise<{ success: boolean; error?: string }> {
  if (!opts.apiKey || !API_KEY_PATTERN.test(opts.apiKey)) {
    return { success: false, error: 'Invalid API key format. Expected: dom_<64 hex chars>' };
  }

  const host = opts.dnsServer || '185.204.169.26';
  const port = opts.dnsPort || 3000;
  const path = '/agents/register';
  const payload = JSON.stringify({
    domain: opts.agentName,
    endpoint: opts.endpoint,
    ttl: opts.ttl || 300,
    manifest: {
      description: opts.description || `Docker agent: ${opts.agentName}`,
      capabilities: opts.capabilities || ['messaging'],
      protocolVersions: ['1.0'],
    },
  });

  const timestamp = Math.floor(Date.now() / 1000).toString();
  const signature = computeSignature(opts.apiKey, 'POST', path, timestamp, payload);

  return new Promise((resolve) => {
    const req = http.request(
      {
        hostname: host,
        port,
        path,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-AGENT-ID': opts.apiKey.substring(0, 20),
          'X-AGENT-TIMESTAMP': timestamp,
          'X-AGENT-SIGNATURE': signature,
          'User-Agent': 'agenium-docker-agent/1.0.0',
          'Content-Length': Buffer.byteLength(payload),
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          if (res.statusCode && res.statusCode < 400) {
            resolve({ success: true });
          } else {
            try {
              const parsed = JSON.parse(data);
              resolve({ success: false, error: parsed.error || `HTTP ${res.statusCode}` });
            } catch {
              resolve({ success: false, error: `HTTP ${res.statusCode}` });
            }
          }
        });
      },
    );
    req.on('error', (err) => resolve({ success: false, error: err.message }));
    req.write(payload);
    req.end();
  });
}
