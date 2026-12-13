import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { BitigError } from '../../errors';

/**
 * Formats a plain text tool response.
 */
export function textResult(text: string): CallToolResult {
  return {
    content: [{ type: 'text', text }]
  };
}

/**
 * Formats a JSON-serializable object as a text tool response.
 */
export function jsonResult(data: unknown): CallToolResult {
  return {
    content: [{ type: 'text', text: JSON.stringify(data, null, 2) }]
  };
}

/**
 * Formats an error as a standard MCP error tool response.
 */
export function errorResult(error: unknown): CallToolResult {
  if (error instanceof BitigError) {
    return {
      isError: true,
      content: [{ type: 'text', text: `Error [${error.code}]: ${error.message}` }]
    };
  }
  const message = error instanceof Error ? error.message : String(error);
  return {
    isError: true,
    content: [{ type: 'text', text: `Error: ${message}` }]
  };
}

/**
 * Wraps an async tool handler with uniform error handling.
 */
export async function withToolErrorHandling(
  fn: () => Promise<CallToolResult> | CallToolResult
): Promise<CallToolResult> {
  try {
    return await fn();
  } catch (error) {
    return errorResult(error);
  }
}
