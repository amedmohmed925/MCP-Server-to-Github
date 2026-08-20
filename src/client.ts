import { Client } from "@modelcontextprotocol/sdk/client";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio";

const client = new Client({
  name: "githup-mcp-client",
  version: "1.0.0",
});

const transport = new StdioClientTransport({
  command: "node",
  args: ["dist/index.js"],
});

await client.connect(transport);

console.log("Connected to MCP server!");

const tools = await client.listTools();

console.log("Available tools:");
console.log(tools.tools);


const repositoryResult = await client.callTool({
    name: "get_repository",
    arguments:{
        owner:"amedmohmed925",
        repo:"QRcode",
    },
});

console.log("succses repositoryResult");
// console.log(repositoryResult);


const myRepositoriesResult = await client.callTool({
  name: "get_my_repositories",
  arguments: {},
});

console.log("get_my_repositories result:");
console.log("succeses myRepositoriesResult");


console.log("-----------------------------------");
// console.log("Testing create_repository tool...");
// const createRepoResult = await client.callTool({
//   name: "create_repository",
//   arguments: {
//     name: "mcp-test-repo", // اسم الريبو اللي هيتعمل
//     description: "This repo was created by AI using MCP Server!",
//     isPrivate: true,
//   },
// });

// console.log("create_repository result:");
// console.log(createRepoResult);


console.log("-----------------------------------");
console.log("Testing create_issue tool...");
const createIssueResult = await client.callTool({
  name: "create_issue",
  arguments: {
    owner: "amedmohmed925",
    repo: "mcp-test-repo",
    title: "أول مشكلة من خلال الـ AI",
    body: "تم إنشاء هذه المشكلة لاختبار أداة create_issue عبر الـ MCP Server. الشغل طالع عظمة!",
  },
});

console.log("create_issue result:");
console.log(createIssueResult);

console.log("-----------------------------------");
console.log("Testing list_issues tool...");
const listIssuesResult = await client.callTool({
  name: "list_issues",
  arguments: {
    owner: "amedmohmed925",
    repo: "mcp-test-repo",
  },
});

console.log("list_issues result:");
console.log(listIssuesResult);



