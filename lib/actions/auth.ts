'use server';

import { signOut as nextAuthSignOut } from 'next-auth/react';

export async function signOut() {
  // This will be called from client components
  // The actual sign out is handled by next-auth/react on the client
  return { success: true };
}
