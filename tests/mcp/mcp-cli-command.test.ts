import * as path from 'path';
import { parseArgs } from '../../src/cli/args';
import { handleMcp } from '../../src/cli/commands/mcp';
import { McpTransportFactory } from '../../src/mcp/mcp-transport-factory';
import { IMcpTransport } from '../../src/mcp/interfaces';

describe('handleMcp CLI command', () => {
  let exitSpy: jest.SpyInstance;
  let errorSpy: jest.SpyInstance;
  let createTransportSpy: jest.SpyInstance;
  let mockTransport: IMcpTransport;

  beforeEach(() => {
    mockTransport = {
      start: jest.fn().mockResolvedValue(undefined),
      stop: jest.fn().mockResolvedValue(undefined)
    };
    createTransportSpy = jest
      .spyOn(McpTransportFactory, 'createTransport')
      .mockReturnValue(mockTransport);
    exitSpy = jest.spyOn(process, 'exit').mockImplementation((() => {
      throw new Error('process.exit');
    }) as never);
    errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    createTransportSpy.mockRestore();
    exitSpy.mockRestore();
    errorSpy.mockRestore();
  });

  it('should default to stdio transport when --transport is omitted', async () => {
    await handleMcp({ positionals: [] });

    expect(createTransportSpy).toHaveBeenCalledWith({
      transport: 'stdio',
      rootDir: process.cwd(),
      port: undefined,
      host: undefined,
      authToken: process.env.BITIG_MCP_TOKEN
    });
    expect(mockTransport.start).toHaveBeenCalledTimes(1);
  });

  it('should pass http options when --transport http is provided', async () => {
    await handleMcp({
      positionals: [],
      transport: 'HTTP',
      port: 4050,
      host: '0.0.0.0',
      root: './custom-root',
      token: 'cli-token'
    });

    expect(createTransportSpy).toHaveBeenCalledWith({
      transport: 'http',
      rootDir: path.resolve('./custom-root'),
      port: 4050,
      host: '0.0.0.0',
      authToken: 'cli-token'
    });
    expect(mockTransport.start).toHaveBeenCalledTimes(1);
  });

  it('should exit with code 1 for unsupported transport mode', async () => {
    await expect(handleMcp({ positionals: [], transport: 'grpc' })).rejects.toThrow('process.exit');
    expect(exitSpy).toHaveBeenCalledWith(1);
    expect(errorSpy).toHaveBeenCalledWith(
      expect.stringContaining('Unsupported MCP transport "grpc"')
    );
  });

  it('should exit with code 1 if transport.start() throws', async () => {
    (mockTransport.start as jest.Mock).mockRejectedValueOnce(new Error('bind failed'));

    await expect(handleMcp({ positionals: [] })).rejects.toThrow('process.exit');
    expect(exitSpy).toHaveBeenCalledWith(1);
    expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('bind failed'));
  });

  it('should parse --stateless flag and pass stateless: true to createTransport', async () => {
    const parsed = parseArgs(['mcp', '--transport', 'http', '--stateless']);
    expect(parsed.stateless).toBe(true);

    await handleMcp(parsed);
    expect(createTransportSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        transport: 'http',
        stateless: true
      })
    );
  });
});
