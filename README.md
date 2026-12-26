# CampusHelp: AI Agent with MCP and RAG

A university helpdesk chatbot built with n8n and a React frontend. The university rules in the knowledge base are sample data.

## Features
- Answers questions about attendance, fees, library, FYP and scholarships
- Calculates attendance percentage and exam eligibility
- GPA calculator, attendance planner and late fine calculator

## Project Components
| Component | Implementation |
|---|---|
| AI Agent | n8n AI Agent with Google Gemini |
| MCP | Separate MCP server and MCP client workflows |
| RAG | Keyword-based retrieval over `knowledge_base.txt` |
| JSON | n8n workflow files and tool input schemas |
| Website | React frontend (see `screenshots/`) |

## How It Works
Website → n8n Chat Trigger → AI Agent → MCP Client → MCP Server → Tool → Answer

## Setup: n8n
1. Import both workflow JSON files into n8n.
2. Add your Gemini API key to the Gemini Model node.
3. Copy the Production URL of the MCP Server node into the MCP Client endpoint.
4. Publish both workflows.

## Setup: Frontend
Requires Node.js.
1. Replace the chat URL in the frontend code with your own n8n chat URL.
2. Run `npm install`
3. Run `npm run dev`

The frontend does not need a Gemini API key, because the key is stored in n8n.
