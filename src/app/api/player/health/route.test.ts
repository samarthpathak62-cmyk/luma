/** @jest-environment node */
import { GET } from './route';

describe('provider health check', () => {
  const originalFetch = global.fetch;
  const fetchMock = jest.fn();
  beforeEach(() => {
    global.fetch = fetchMock;
    fetchMock.mockReset();
  });
  afterAll(() => {
    global.fetch = originalFetch;
  });

  it('marks 5xx and network errors down, 4xx up, and only probes config origins', async () => {
    fetchMock.mockImplementation(async (url: string) => {
      if (url.includes('vidnest')) throw new Error('network');
      if (url.includes('viduki')) return new Response(null, { status: 522 });
      return new Response(null, { status: 403 });
    });
    const body = await (await GET()).json();
    expect(body.results['vidnest'].status).toBe('down');
    expect(body.results['viduki-lang'].status).toBe('down');
    expect(body.results['vidfast'].status).toBe('up');
    expect(body.results['bingr']).toBeUndefined();
    fetchMock.mock.calls.forEach(([url]) =>
      expect(String(url)).toMatch(/^https:\/\/[^/]+$/),
    );
  });
});
