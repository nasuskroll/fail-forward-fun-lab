import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { StudentDemoContext } from '@/contexts/StudentDemoContext';
import { useLessonProgress } from './useLessonProgress';
const { from } = vi.hoisted(() => ({ from: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from } }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: { id: 'real-signed-in-user' } }) }));
vi.mock('@/hooks/useOptimizedUserData', () => ({ useOptimizedUserData: () => ({ completedLessons: [4], loading: false, refreshData: vi.fn() }) }));
vi.mock('@/hooks/use-toast', () => ({ useToast: () => ({ toast: vi.fn() }) }));
describe('read-only demo lesson boundary', () => {
  it('uses sample progress even when a real user is signed in', () => {
    const { result } = renderHook(() => useLessonProgress(), { wrapper: ({ children }) => <StudentDemoContext.Provider value={true}>{children}</StudentDemoContext.Provider> });
    expect(result.current.completedLessons).toEqual([1, 2, 3]);
    expect(result.current.isLessonComplete(4)).toBe(false);
  });
  it('never writes demo completions or reflections to real records', async () => {
    const { result } = renderHook(() => useLessonProgress(), { wrapper: ({ children }) => <StudentDemoContext.Provider value={true}>{children}</StudentDemoContext.Provider> });
    expect(await result.current.markLessonComplete(4)).toBe(false);
    expect(await result.current.saveReflection(4, 'question', 'sample')).toBe(false);
    expect(await result.current.getReflections(1)).toHaveProperty('surprise');
    expect(from).not.toHaveBeenCalled();
  });
});
