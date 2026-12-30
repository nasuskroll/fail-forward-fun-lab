import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { StudentDemoContext } from '@/contexts/StudentDemoContext';
import { useLessonProgress } from './useLessonProgress';
const { from, rpc, refreshData } = vi.hoisted(() => ({ from: vi.fn(), rpc: vi.fn(), refreshData: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from, rpc } }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: { id: 'real-signed-in-user' } }) }));
vi.mock('@/hooks/useOptimizedUserData', () => ({ useOptimizedUserData: () => ({ completedLessons: [4], loading: false, refreshData }) }));
vi.mock('@/hooks/use-toast', () => ({ useToast: () => ({ toast: vi.fn() }) }));
beforeEach(() => vi.clearAllMocks());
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
    expect(rpc).not.toHaveBeenCalled();
  });
});

describe('verified lesson completion', () => {
  it('uses server verification rather than inserting a completion directly', async () => {
    rpc.mockResolvedValueOnce({ data: true, error: null });
    const { result } = renderHook(() => useLessonProgress());
    expect(await result.current.markLessonComplete(1)).toBe(true);
    expect(rpc).toHaveBeenCalledWith('complete_lesson', { lesson_id_param: 1 });
    expect(from).not.toHaveBeenCalled();
    expect(refreshData).toHaveBeenCalledOnce();
  });

  it('does not unlock a lesson when the server rejects missing reflections', async () => {
    rpc.mockResolvedValueOnce({ data: null, error: { message: 'Missing required reflections' } });
    const { result } = renderHook(() => useLessonProgress());
    expect(await result.current.markLessonComplete(1)).toBe(false);
    expect(refreshData).not.toHaveBeenCalled();
  });

  it('does not accept an unverified completion response', async () => {
    rpc.mockResolvedValueOnce({ data: false, error: null });
    const { result } = renderHook(() => useLessonProgress());
    expect(await result.current.markLessonComplete(1)).toBe(false);
    expect(refreshData).not.toHaveBeenCalled();
  });
});
