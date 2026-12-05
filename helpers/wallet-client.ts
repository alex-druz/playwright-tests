import { createHmac } from 'node:crypto';
import type { APIRequestContext } from '@playwright/test';

// The shared secret of the wallet mock (test data, not a real secret)
const SECRET = process.env.WALLET_SECRET ?? 'test-secret';

/** HMAC-SHA256 of "<timestamp>.<raw body>" in hex, the same as the wallet does */
export function sign(timestamp: string, rawBody: string): string {
  return createHmac('sha256', SECRET).update(`${timestamp}.${rawBody}`).digest('hex');
}

/** Options to break a request on purpose in negative tests */
export interface CallOptions {
  timestamp?: string; // sign with this timestamp instead of "now"
  signature?: string; // send this signature instead of the right one
  headers?: Record<string, string>; // extra headers, e.g. X-Simulate
  timeout?: number; // give up after this many ms, like a provider does (Playwright's default is 30 s)
}

/** What every call returns: HTTP status + the JSON body */
export interface WalletResponse {
  status: number;
  body: Record<string, any>;
}

/**
 * A small client for the wallet mock: signs every request like a game provider does.
 * Playwright's `request` does the HTTP part.
 */
export class WalletClient {
  constructor(private request: APIRequestContext) {}

  async call(path: string, payload: object, options: CallOptions = {}): Promise<WalletResponse> {
    // Turn the body into a string once: the signature must be made from exactly what is sent
    const rawBody = JSON.stringify(payload);
    const timestamp = options.timestamp ?? Math.floor(Date.now() / 1000).toString();
    const signature = options.signature ?? sign(timestamp, rawBody);

    const response = await this.request.post(path, {
      data: rawBody,
      headers: {
        'Content-Type': 'application/json',
        'X-Timestamp': timestamp,
        'X-Signature': signature,
        ...options.headers,
      },
      timeout: options.timeout,
    });

    return { status: response.status(), body: await response.json() };
  }

  /** Back to the starting test data (service endpoint, no signature) */
  async reset(): Promise<void> {
    await this.request.post('/admin/reset');
  }
}
