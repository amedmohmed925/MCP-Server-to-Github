import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { Buffer } from "node:buffer";


export function registerGitHubTools(
  server: McpServer,
  githubToken: string
) {
  server.registerTool(
    "get_repository",
    {
      description: "Get information about a GitHub repository",

      inputSchema: {
        owner: z.string().describe("GitHub repository owner"),
        repo: z.string().describe("GitHub repository name"),
      },
    },

    async ({ owner, repo }) => {
      const response = await fetch(
        `https://api.github.com/repos/${owner}/${repo}`,
        {
          headers: {
            Authorization: `Bearer ${githubToken}`,
            Accept: "application/vnd.github+json",
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json();

        return {
          content: [
            {
              type: "text",
              text: `GitHub API error (${response.status}): ${
                errorData.message ?? response.statusText
              }`,
            },
          ],
          isError: true,
        };
      }

      const data = await response.json();

      const repository = {
        name: data.name,
        fullName: data.full_name,
        description: data.description,
        url: data.html_url,
        language: data.language,
        stars: data.stargazers_count,
        forks: data.forks_count,
        openIssues: data.open_issues_count,
        defaultBranch: data.default_branch,
      };

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(repository, null, 2),
          },
        ],
      };
    }
  );

server.registerTool(
  "get_my_repositories",
  {
    description: "Get repositories accessible to the authenticated GitHub user",
  },

  async () => {
    const response = await fetch(
      "https://api.github.com/user/repos?sort=updated&per_page=30",
      {
        headers: {
          Authorization: `Bearer ${githubToken}`,
          Accept: "application/vnd.github+json",
        },
      }
    );

    if (!response.ok) {
      const errorData = await response.json();

      return {
        content: [
          {
            type: "text",
            text: `GitHub API error (${response.status}): ${
              errorData.message ?? response.statusText
            }`,
          },
        ],
        isError: true,
      };
    }

    const data = await response.json();

    const repositories = data.map((repo: any) => ({
      name: repo.name,
      fullName: repo.full_name,
      private: repo.private,
      description: repo.description,
      url: repo.html_url,
      language: repo.language,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      updatedAt: repo.updated_at,
    }));

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(repositories, null, 2),
        },
      ],
    };
  }
);



  server.registerTool(
    "create_repository",
    {
      description: "Create a new GitHub repository for the authenticated user",
      inputSchema: {
        name: z.string().describe("Repository name"),
        description: z.string().optional().describe("Repository description"),
        isPrivate: z.boolean().optional().default(true).describe("Whether the repository should be private"),
      },
    },
    async ({ name, description, isPrivate }) => {
      const response = await fetch("https://api.github.com/user/repos", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${githubToken}`,
          Accept: "application/vnd.github+json",
          "Content-Type": "application/json", 
        },
        body: JSON.stringify({
          name,
          description: description ?? "",
          private: isPrivate ?? true,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        return {
          content: [
            {
              type: "text",
              text: `GitHub API error (${response.status}): ${errorData.message ?? response.statusText}`,
            },
          ],
          isError: true,
        };
      }

      const data = await response.json();
      return {
        content: [
          {
            type: "text",
            text: `Successfully created repository! URL: ${data.html_url}`,
          },
        ],
      };
    }
  );

 
  server.registerTool(
    "list_issues",
    {
      description: "List issues for a specific GitHub repository",
      inputSchema: {
        owner: z.string().describe("GitHub repository owner"),
        repo: z.string().describe("GitHub repository name"),
      },
    },
    async ({ owner, repo }) => {
      const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/issues?state=open`, {
        headers: {
          Authorization: `Bearer ${githubToken}`,
          Accept: "application/vnd.github+json",
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        return {
          content: [
            {
              type: "text",
              text: `GitHub API error (${response.status}): ${errorData.message ?? response.statusText}`,
            },
          ],
          isError: true,
        };
      }

      const data = await response.json();
      const issues = data.map((issue: any) => ({
        number: issue.number,
        title: issue.title,
        state: issue.state,
        user: issue.user.login,
        url: issue.html_url,
      }));

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(issues, null, 2),
          },
        ],
      };
    }
  );

  
  server.registerTool(
    "create_issue",
    {
      description: "Create a new issue in a GitHub repository",
      inputSchema: {
        owner: z.string().describe("GitHub repository owner"),
        repo: z.string().describe("GitHub repository name"),
        title: z.string().describe("Title of the issue"),
        body: z.string().optional().describe("Description/body of the issue"),
      },
    },
    async ({ owner, repo, title, body }) => {
      const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/issues`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${githubToken}`,
          Accept: "application/vnd.github+json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          body: body ?? "",
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        return {
          content: [
            {
              type: "text",
              text: `GitHub API error (${response.status}): ${errorData.message ?? response.statusText}`,
            },
          ],
          isError: true,
        };
      }

      const data = await response.json();
      return {
        content: [
          {
            type: "text",
            text: `Successfully created issue #${data.number}! URL: ${data.html_url}`,
          },
        ],
      };
    }
  );



  

  server.registerTool(
    "get_file_content",
    {
      description: "Get the content of a specific file in a GitHub repository",
      inputSchema: {
        owner: z.string().describe("GitHub repository owner"),
        repo: z.string().describe("GitHub repository name"),
        path: z.string().describe("Path to the file (e.g., src/index.ts)"),
      },
    },
    async ({ owner, repo, path }) => {
      const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${path}`, {
        headers: {
          Authorization: `Bearer ${githubToken}`,
          Accept: "application/vnd.github+json",
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        return {
          content: [{ type: "text", text: `GitHub API error (${response.status}): ${errorData.message ?? response.statusText}` }],
          isError: true,
        };
      }

      const data = await response.json();


      if (Array.isArray(data) || data.type !== "file") {
        return {
          content: [{ type: "text", text: "Error: The specified path is a directory, not a file." }],
          isError: true,
        };
      }


      const content = Buffer.from(data.content, "base64").toString("utf-8");

      return {
        content: [
          {
            type: "text",
            text: content,
          },
        ],
      };
    }
  );

  // ==========================================
  // 5. أداة البحث في الأكواد (Search Code)
  // ==========================================
  server.registerTool(
    "search_code",
    {
      description: "Search for code within a specific GitHub repository",
      inputSchema: {
        owner: z.string().describe("GitHub repository owner"),
        repo: z.string().describe("GitHub repository name"),
        query: z.string().describe("The search query (e.g., a function name or keyword)"),
      },
    },
    async ({ owner, repo, query }) => {
      const encodedQuery = encodeURIComponent(`${query} repo:${owner}/${repo}`);
      const response = await fetch(`https://api.github.com/search/code?q=${encodedQuery}`, {
        headers: {
          Authorization: `Bearer ${githubToken}`,
          Accept: "application/vnd.github+json",
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        return {
          content: [{ type: "text", text: `GitHub API error (${response.status}): ${errorData.message ?? response.statusText}` }],
          isError: true,
        };
      }

      const data = await response.json();
      

      const results = data.items.map((item: any) => ({
        name: item.name,
        path: item.path,
        url: item.html_url,
      }));

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(results, null, 2),
          },
        ],
      };
    }
  );



}



