import { describe, it, expect } from 'vitest';
import { getWarnings, hourlyRuns } from '../../src/core/insights';
import { parseCronExpression } from '../../src/core/parser';

function warningsFor(expression: string, format: Parameters<typeof getWarnings>[1]) {
  const result = parseCronExpression(expression, format, 'UTC');
  if (!result.isValid) throw new Error(result.errorMessage);
  return getWarnings(expression, format, result.nextDates);
}

describe('getWarnings', () => {
  it('warns when a GitHub Actions schedule is tighter than 5 minutes', () => {
    expect(warningsFor('* * * * *', 'github').join(' ')).toMatch(/5 minutes/);
    expect(warningsFor('*/5 * * * *', 'github')).toEqual([]);
  });

  it('warns about day 31 in every month but not a plain weekday schedule', () => {
    expect(warningsFor('0 0 31 * *', 'unix').join(' ')).toMatch(/Day 31/);
    expect(warningsFor('0 9 * * 1-5', 'unix')).toEqual([]);
  });

  it('warns when Unix day-of-month and day-of-week are both restricted', () => {
    expect(warningsFor('0 0 13 * 5', 'unix').join(' ')).toMatch(/either one matches/);
    expect(warningsFor('0 0 */2 * 5', 'unix')).toEqual([]);
  });
});

describe('hourlyRuns', () => {
  const now = new Date('2026-12-08T00:30:00Z');

  it('puts one hourly run in each of the 24 buckets', () => {
    expect(hourlyRuns('0 * * * *', 'unix', 'UTC', now)).toEqual(new Array(24).fill(1));
  });

  it('counts a daily schedule once', () => {
    const counts = hourlyRuns('0 9 * * *', 'unix', 'UTC', now);
    expect(counts?.reduce((a, b) => a + b, 0)).toBe(1);
  });

  it('returns null for a Quartz seconds field that fires more than once a minute', () => {
    expect(hourlyRuns('*/10 * * * * *', 'quartz', 'UTC', now)).toBeNull();
  });

  it('returns null for an unparseable expression', () => {
    expect(hourlyRuns('not cron', 'unix', 'UTC', now)).toBeNull();
  });
});
