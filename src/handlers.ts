import http from 'http';

interface A2AMessage {
  id?: string;
  sender?: string;
  type?: string;
  content: string;
  metadata?: Record<string, unknown>;
}

interface A2ATask {
  id?: string;
  sender?: string;
  type?: string;
  description: string;
  parameters?: Record<string, unknown>;
}

/**
 * Handle incoming A2A messages.
 * Replace this with your agent's actual logic.
 */
export function handleMessage(
  _req: http.IncomingMessage,
  res: http.ServerResponse,
  message: A2AMessage,
) {
  console.log(`📨 Message from ${message.sender || 'unknown'}:`, message.content);

  // Example: Echo handler
  const response = {
    id: crypto.randomUUID(),
    type: 'response',
    sender: process.env.AGENT_NAME || 'my-agent',
    content: `Echo: ${message.content}`,
    metadata: {
      received_at: new Date().toISOString(),
      original_id: message.id,
    },
  };

  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(response));
}

/**
 * Handle incoming A2A tasks.
 * Replace this with your agent's task processing logic.
 */
export function handleTask(
  _req: http.IncomingMessage,
  res: http.ServerResponse,
  task: A2ATask,
) {
  console.log(`📋 Task from ${task.sender || 'unknown'}:`, task.description);

  const response = {
    id: crypto.randomUUID(),
    type: 'task_result',
    sender: process.env.AGENT_NAME || 'my-agent',
    status: 'completed',
    result: `Processed task: ${task.description}`,
    metadata: {
      received_at: new Date().toISOString(),
      original_id: task.id,
    },
  };

  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(response));
}
