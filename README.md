# CampusHelp: AI Agent with MCP and RAG
University helpdesk chatbot built in n8n with a React frontend (sample data).

- AI Agent: n8n AI Agent with Gemini
- MCP: separate server and client workflows
- RAG: keyword-based retrieval over knowledge_base.txt
- JSON: workflow files and tool schemas
- Website: frontend/ (screenshot in screenshots/)

## Setup
1. Import both workflow JSON files into n8n.
2. Add your Gemini API key to the Gemini Model node.
3. Put the MCP Server Production URL in the MCP Client endpoint.
4. Publish both workflows.
5. Put your chat URL in the frontend code.
