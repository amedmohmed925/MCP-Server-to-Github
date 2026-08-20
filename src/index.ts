import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import dotenv from "dotenv";
import { registerGitHubTools } from "./tools/github.js";
console.log = console.error;
dotenv.config();

const githubToken = process.env.GITHUB_TOKEN;

if (!githubToken) {
  throw new Error("GitHub token is not set");
}

const server = new McpServer({
  name: "github-mcp",
  version: "1.0.0",
});

registerGitHubTools(server, githubToken);

const transport = new StdioServerTransport();

await server.connect(transport);