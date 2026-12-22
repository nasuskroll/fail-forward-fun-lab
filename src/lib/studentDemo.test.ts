import { describe, expect, it } from 'vitest';
import { demoChallenges, demoCompletedLessons, demoSubmissions, getDemoChallengeStatus, demoProgress } from './studentDemo';
describe('protected student sample', () => {
  it('preloads completed lessons and submissions with consistent progress', () => {
    expect(demoCompletedLessons).toEqual([1, 2, 3]);
    expect(demoSubmissions).toHaveLength(5);
    expect(demoProgress).toBe(33);
    expect(demoSubmissions.every(item => demoChallenges.some(c => c.id === item.challengeId))).toBe(true);
  });
  it('keeps all challenges browsable including locked ones', () => {
    expect(demoChallenges).toHaveLength(40);
    expect(new Set(demoChallenges.map(c => c.id)).size).toBe(40);
    expect(getDemoChallengeStatus(demoChallenges.find(c => c.id === 34)!)).toBe('Locked');
  });
  it('unlocks only challenges whose required lessons are complete', () => {
    expect(getDemoChallengeStatus(demoChallenges.find(c => c.id === 3)!)).toBe('Unlocked');
    expect(getDemoChallengeStatus(demoChallenges.find(c => c.id === 1)!)).toBe('Completed');
    expect(getDemoChallengeStatus({ id: 999, requiredLessons: [1, 4] })).toBe('Locked');
  });
});
