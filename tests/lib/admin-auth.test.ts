import { afterEach, describe, expect, it } from 'vitest';
import { isAdminRequest } from '../../src/lib/admin-auth';

const originalToken = process.env.ADMIN_TOKEN;

function request(token?: string): Request {
  return new Request('http://localhost/api/drop-points', {
    method: 'POST',
    headers: token ? { 'x-admin-token': token } : undefined,
  });
}

afterEach(() => {
  if (originalToken === undefined) delete process.env.ADMIN_TOKEN;
  else process.env.ADMIN_TOKEN = originalToken;
});

describe('isAdminRequest', () => {
  it('denies when ADMIN_TOKEN is not configured', () => {
    delete process.env.ADMIN_TOKEN;
    expect(isAdminRequest(request('anything'))).toBe(false);
  });

  it('denies a wrong token', () => {
    process.env.ADMIN_TOKEN = 'secret';
    expect(isAdminRequest(request('wrong'))).toBe(false);
  });

  it('allows the configured token', () => {
    process.env.ADMIN_TOKEN = 'secret';
    expect(isAdminRequest(request('secret'))).toBe(true);
  });
});