import { PdfCompiler } from '../src/pdf-compiler';

const mockLaunch = jest.fn();

jest.mock('../src/puppeteer-loader', () => ({
  loadPuppeteer: jest.fn(async () => ({
    launch: (...args: unknown[]) => mockLaunch(...args)
  }))
}));

describe('PdfCompiler', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should call Puppeteer browser launch, newPage, setContent, pdf, and close', async () => {
    const mockPdf = jest.fn().mockResolvedValue(Buffer.from('pdf data'));
    const mockSetContent = jest.fn().mockResolvedValue(undefined);
    const mockNewPage = jest.fn().mockResolvedValue({
      setContent: mockSetContent,
      pdf: mockPdf
    });
    const mockClose = jest.fn().mockResolvedValue(undefined);
    const mockBrowser = {
      newPage: mockNewPage,
      close: mockClose
    };

    mockLaunch.mockResolvedValue(mockBrowser);

    const compiler = new PdfCompiler();
    const result = await compiler.compileToPdf('<html></html>', 'output.pdf');

    expect(mockLaunch).toHaveBeenCalledWith(
      expect.objectContaining({
        headless: true
      })
    );
    expect(mockNewPage).toHaveBeenCalled();
    expect(mockSetContent).toHaveBeenCalledWith(
      '<html></html>',
      expect.objectContaining({
        waitUntil: 'load'
      })
    );
    expect(mockPdf).toHaveBeenCalledWith(
      expect.objectContaining({
        path: expect.any(String),
        format: 'A4',
        margin: { top: 0, bottom: 0, left: 0, right: 0 }
      })
    );
    expect(mockClose).toHaveBeenCalled();
    expect(result).toContain('output.pdf');
  });

  it('should throw an error and close browser if puppeteer launch fails', async () => {
    mockLaunch.mockRejectedValue(new Error('launch error'));

    const compiler = new PdfCompiler();
    await expect(compiler.compileToPdf('<html></html>', 'output.pdf')).rejects.toThrow(
      'launch error'
    );
  });

  it('should wait for __BITIG_PAGED_READY__ when HTML includes Paged.js hook', async () => {
    const mockPdf = jest.fn().mockResolvedValue(Buffer.from('pdf data'));
    const mockSetContent = jest.fn().mockResolvedValue(undefined);
    const mockWaitForFunction = jest.fn().mockResolvedValue(undefined);
    const mockNewPage = jest.fn().mockResolvedValue({
      setContent: mockSetContent,
      waitForFunction: mockWaitForFunction,
      pdf: mockPdf
    });
    const mockClose = jest.fn().mockResolvedValue(undefined);

    mockLaunch.mockResolvedValue({
      newPage: mockNewPage,
      close: mockClose
    });

    const compiler = new PdfCompiler();
    await compiler.compileToPdf(
      '<html><script>window.__BITIG_PAGED_READY__ = true;</script></html>',
      'output.pdf'
    );

    expect(mockWaitForFunction).toHaveBeenCalledWith('window.__BITIG_PAGED_READY__ === true', {
      timeout: 30000
    });
    expect(mockPdf).toHaveBeenCalled();
    expect(mockClose).toHaveBeenCalled();
  });
});
