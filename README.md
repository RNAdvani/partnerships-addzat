# Mini Agent Orchestrator (Express + TypeScript)

Small backend service for order workflow orchestration:
- natural language input
- planner step generation via Gemini (with fallback mock planner)
- async tool execution
- guardrails on failure state

## What it does

Single API endpoint:
- `POST /agent/order`

Input example:
```json
{
  "request": "Cancel my order #9921 and email me the confirmation at user@example.com."
}
```

Planner output is a task list like:
- `cancel_order(order_id)`
- `send_email(email, message)`

Execution rules:
- `cancel_order` has random 20% fail simulation
- if cancel fails, `send_email` is not executed
- response returns a clear state object with logs/results

## Quick start

1) Install deps
```bash
npm install
```

2) Configure env
```bash
copy .env.example .env
```
Add your Gemini key in `.env`:
```env
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=gemini-3-flash-preview
```

3) Run dev server
```bash
npm run dev
```

4) Test API
```bash
curl -X POST http://localhost:3000/agent/order \
  -H "Content-Type: application/json" \
  -d "{\"request\":\"Cancel my order #9921 and email me the confirmation at user@example.com.\"}"
```

## Notes

- If `GEMINI_API_KEY` is missing or API fails, service uses a local fallback parser.
- This project avoids heavy agent frameworks intentionally; planner + orchestrator are handwritten.
