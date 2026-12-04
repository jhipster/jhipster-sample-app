import { afterEach, describe, expect, it, vi } from 'vitest';

import { byteLength, byteSize, openFile, paddingSize, toBase64, toOpenableContentType } from './data-utils';

describe('data utils', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('should compute the size of a base64 value', () => {
    expect(paddingSize('AA==')).toBe(2);
    expect(paddingSize('AAA=')).toBe(1);
    expect(paddingSize('AAAA')).toBe(0);
    expect(byteLength('AAAAAA==')).toBe(4);
    expect(byteSize('AAAAAAAA')).toBe('6 bytes');
  });

  it('should read a file as base64', () => {
    // The read completes synchronously, independent of the timers a test may have faked.
    const result = vi.fn<() => unknown>(() => `data:text/plain;base64,${btoa('jhipster')}`);
    vi.stubGlobal(
      'FileReader',
      class {
        onload?: (event: unknown) => void;

        readAsDataURL(): void {
          this.onload?.({ target: { result: result() } });
        }
      },
    );
    const callback = vi.fn();

    toBase64(new File(['jhipster'], 'file.txt', { type: 'text/plain' }), callback);
    result.mockReturnValue(null);
    toBase64(new File(['jhipster'], 'file.txt', { type: 'text/plain' }), callback);

    expect(callback).toHaveBeenCalledExactlyOnceWith(btoa('jhipster'));
  });

  it('should open only safe content types', () => {
    expect(toOpenableContentType('image/png; charset=utf-8', 'image')).toBe('image/png');
    expect(toOpenableContentType('image/svg+xml', 'image')).toBe('application/octet-stream');
    expect(toOpenableContentType('text/plain', 'text')).toBe('text/plain');
    expect(toOpenableContentType('text/html', 'text')).toBe('application/octet-stream');
    expect(toOpenableContentType(undefined)).toBe('application/octet-stream');
  });

  it('should open a file in a new window, revoking its url once loaded', () => {
    const win: { onload?: () => void } = {};
    const open = vi.spyOn(globalThis, 'open').mockReturnValue(win as unknown as Window);
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:file');
    const revokeObjectURL = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

    openFile(btoa('jhipster'), 'text/plain', 'text');
    win.onload!();
    open.mockReturnValue(null);
    openFile(btoa('jhipster'), 'text/plain', 'text');

    expect(open).toHaveBeenCalledWith('blob:file');
    expect(revokeObjectURL).toHaveBeenCalledOnce();
  });

  it('should open the bytes the base64 value encodes', async () => {
    vi.spyOn(globalThis, 'open').mockReturnValue(null);
    const createObjectURL = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:file');

    openFile(btoa('\x00\x7f\x80\xff'), 'application/pdf');

    expect(createObjectURL).toHaveBeenCalledOnce();
    const [blob] = createObjectURL.mock.calls[0] as [Blob];
    expect([...new Uint8Array(await blob.arrayBuffer())]).toEqual([0, 127, 128, 255]);
  });
});
