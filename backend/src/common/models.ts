import { Role } from './roles';

// the logged-in user as other code sees it (never contains the password hash)
export interface SafeUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: Role;
}

export interface AccessClaims {
  sub: number;
  sid: string;
  type: 'access';
  role: Role;
}
export interface RefreshClaims {
  sub: number;
  sid: string;
  type: 'refresh';
  jti: string;
}
