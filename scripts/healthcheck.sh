#!/bin/bash
curl -sf http://localhost:${AGENT_PORT:-3000}/health > /dev/null || exit 1
