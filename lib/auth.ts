import jwt from 'jsonwebtoken';

export interface AuthUser {
  id: string;
  role: 'ADMIN' | 'HR' | 'EMPLOYEE';
}

export function verifyToken(token: string): AuthUser | null {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as AuthUser;
    return decoded;
  } catch {
    return null;
  }
}

export function getTokenFromRequest(req: Request): string | null {
  const authHeader = req.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice(7);
  }

  // Also check cookies
  const cookie = req.headers.get('cookie');
  if (cookie) {
    const tokenCookie = cookie
      .split(';')
      .find((c) => c.trim().startsWith('token='));
    if (tokenCookie) {
      return tokenCookie.split('=')[1];
    }
  }

  return null;
}

export function getAuthUser(req: Request): AuthUser | null {
  const token = getTokenFromRequest(req);
  if (!token) return null;
  return verifyToken(token);
}

export function requireAuth(req: Request): AuthUser {
  const user = getAuthUser(req);
  if (!user) {
    throw new Error('Unauthorized');
  }
  return user;
}

export function requireRole(req: Request, ...roles: string[]): AuthUser {
  const user = requireAuth(req);
  if (!roles.includes(user.role)) {
    throw new Error('Forbidden');
  }
  return user;
}
