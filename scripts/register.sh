#!/bin/bash
set -euo pipefail

DNS_SERVER="${DNS_SERVER:-https://dns.agenium.net}"
AGENT_DOMAIN="${AGENT_DOMAIN:?AGENT_DOMAIN is required}"
AGENT_URL="${AGENT_URL:?AGENT_URL is required}"
DNS_API_KEY="${DNS_API_KEY:-}"

echo "🔗 Registering ${AGENT_DOMAIN} → ${AGENT_URL}"

curl -sf -X POST "${DNS_SERVER}/register" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${DNS_API_KEY}" \
  -d "{
    \"domain\": \"${AGENT_DOMAIN}\",
    \"type\": \"A2A\",
    \"value\": \"${AGENT_URL}\",
    \"ttl\": 300
  }" && echo "✅ Registered successfully" || echo "❌ Registration failed"
