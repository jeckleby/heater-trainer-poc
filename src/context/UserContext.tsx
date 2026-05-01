import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';

/**
 * User identity — null in POC.
 * v2: populate from authentication provider (e.g. Clerk, Auth0, or custom backend).
 */
export interface User {
  id: string;
  displayName: string;
  role: 'trainee' | 'instructor' | 'admin';
}

export const UserContext = createContext<User | null>(null);

export function UserProvider({ children }: { children: ReactNode }) {
  // POC: always unauthenticated. Wire in auth in v2 by replacing `null`
  // with the authenticated user from your auth provider.
  return <UserContext.Provider value={null}>{children}</UserContext.Provider>;
}

export function useUser(): User | null {
  return useContext(UserContext);
}
