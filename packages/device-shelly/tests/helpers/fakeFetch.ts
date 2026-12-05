export interface RecordedRequest {
  url: string;
  body: { id: number; method: string; params?: Record<string, unknown> };
}

/**
 * Builds a fetch stand-in that answers each RPC with `respond` and records what was sent.
 */
export function createFakeFetch(
  respond: (request: RecordedRequest) => Response | Promise<Response>,
) {
  const requests: RecordedRequest[] = [];
  const fetch = jest.fn(async (input: string | URL | Request, init?: RequestInit) => {
    const request: RecordedRequest = {
      url: String(input),
      body: JSON.parse(String(init?.body)),
    };
    requests.push(request);
    return respond(request);
  });
  return { fetch: fetch as unknown as typeof globalThis.fetch, requests };
}

export function rpcResult(result: unknown): (request: RecordedRequest) => Response {
  return (request) => Response.json({ id: request.body.id, src: "shellyplus1pm-test", result });
}
