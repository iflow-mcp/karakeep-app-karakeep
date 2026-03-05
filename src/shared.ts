import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import TurndownService from "turndown";

const addr = process.env.KARAKEEP_API_ADDR;
const apiKey = process.env.KARAKEEP_API_KEY;

const getCustomHeaders = () => {
  try {
    return process.env.KARAKEEP_CUSTOM_HEADERS
      ? JSON.parse(process.env.KARAKEEP_CUSTOM_HEADERS)
      : {};
  } catch (e) {
    console.error("Failed to parse KARAKEEP_CUSTOM_HEADERS", e);
    return {};
  }
};

// Simple HTTP client to replace @karakeep/sdk
const baseUrl = `${addr}/api/v1`;

interface ApiResponse<T> {
  data?: T;
  error?: any;
}

async function request<T>(
  method: string,
  path: string,
  options?: RequestInit
): Promise<ApiResponse<T>> {
  const url = `${baseUrl}${path}`;
  try {
    const response = await fetch(url, {
      method,
      headers: {
        ...getCustomHeaders(),
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      ...options,
    });

    if (!response.ok) {
      return {
        error: {
          status: response.status,
          message: response.statusText,
        },
      };
    }

    const data = await response.json();
    return { data };
  } catch (error) {
    return {
      error: {
        message: error instanceof Error ? error.message : String(error),
      },
    };
  }
}

export const karakeepClient = {
  GET: <T>(path: string) => request<T>("GET", path),
  POST: <T>(path: string, options?: any) => request<T>("POST", path, {
    body: JSON.stringify(options?.body),
  }),
  PUT: <T>(path: string) => request<T>("PUT", path),
  DELETE: <T>(path: string, options?: any) => request<T>("DELETE", path, {
    body: JSON.stringify(options?.body),
  }),
};

export const mcpServer = new McpServer({
  name: "Karakeep",
  version: "0.23.0",
});

export const turndownService = new TurndownService();