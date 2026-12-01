import { describe, expect, it, jest } from '@jest/globals';
import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthGuard } from './auth.guard.js';

function contextFor(request: object) {
  return { switchToHttp: () => ({ getRequest: () => request }) } as ExecutionContext;
}

describe('AuthGuard', () => {
  it('rejects requests without a session cookie', async () => {
    const guard = new AuthGuard({} as JwtService, {} as never);
    await expect(guard.canActivate(contextFor({ cookies: {} }))).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('verifies the session and attaches its account identity', async () => {
    const verifyAsync = jest.fn<() => Promise<{ sub: string; email: string; sid: string }>>().mockResolvedValue({ sub: 'account-1', email: 'owner@example.com', sid: 'session-1' });
    const jwt = { verifyAsync } as unknown as JwtService;
    const findFirst = jest.fn<() => Promise<{ id: string } | null>>().mockResolvedValue({ id: 'session-1' });
    const db = { session: { findFirst } } as never;
    const request: { cookies: { opsscale_session: string }; user?: { sub: string; email: string } } = { cookies: { opsscale_session: 'signed-session' } };
    const guard = new AuthGuard(jwt, db);
    await expect(guard.canActivate(contextFor(request))).resolves.toBe(true);
    expect(request.user).toEqual({ sub: 'account-1', email: 'owner@example.com', sid: 'session-1' });
    expect(jwt.verifyAsync).toHaveBeenCalledWith('signed-session');
  });

  it('rejects invalid or expired sessions', async () => {
    const verifyAsync = jest.fn<() => Promise<{ sub: string; email: string; sid: string }>>().mockImplementation(async () => { throw new Error('expired'); });
    const jwt = { verifyAsync } as unknown as JwtService;
    const guard = new AuthGuard(jwt, {} as never);
    await expect(guard.canActivate(contextFor({ cookies: { opsscale_session: 'expired' } }))).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
