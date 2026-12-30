import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider, useAuth } from './AuthContext';

const { signUp } = vi.hoisted(() => ({ signUp: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    auth: {
      onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } })),
      getSession: vi.fn(async () => ({ data: { session: null } })),
      signUp,
    },
  },
}));

describe('student-only public registration', () => {
  beforeEach(() => vi.clearAllMocks());

  it('does not send role metadata during registration', async () => {
    signUp.mockResolvedValueOnce({ error: null });
    const { result } = renderHook(() => useAuth(), { wrapper: AuthProvider });
    await waitFor(() => expect(result.current.loading).toBe(false));
    await result.current.signUp('sample@example.com', 'test-password', 'Sample Student');
    expect(signUp).toHaveBeenCalledWith({
      email: 'sample@example.com',
      password: 'test-password',
      options: {
        emailRedirectTo: `${window.location.origin}/`,
        data: { full_name: 'Sample Student' },
      },
    });
  });
});