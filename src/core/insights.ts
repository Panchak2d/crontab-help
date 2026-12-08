import { CronExpressionParser } from 'cron-parser';
import type { CronFormat } from '../types';
import { normalizeToUnix, splitFields } from './formats';

const HOUR_MS = 3_600_000;
const MAX_RUNS = 1500;

/**
 * Counts runs in each of the next 24 hours, bucket 0 = the first hour from `now`.
 * Returns null when the expression cannot be counted: it fails to parse, or a
 * Quartz seconds field fires more than once a minute (seconds are dropped by
 * normalizeToUnix, so the counts would be wrong).
 */
export function hourlyRuns(
  expression: string,
  format: CronFormat,
  timezone: string,
  now: Date = new Date(),
): number[] | null {
  const trimmed = expression.trim();
  if (format === 'quartz' && !/^\d+$/.test(splitFields(trimmed)[0] ?? '')) return null;
  try {
    const start = now.getTime();
    const interval = CronExpressionParser.parse(normalizeToUnix(trimmed, format), {
      tz: timezone,
      currentDate: now,
      endDate: new Date(start + 24 * HOUR_MS),
    });
    const counts: number[] = new Array(24).fill(0);
    for (let i = 0; i < MAX_RUNS && interval.hasNext(); i++) {
      const bucket = Math.floor((interval.next().toDate().getTime() - start) / HOUR_MS);
      if (bucket >= 0 && bucket < 24) counts[bucket]++;
    }
    return counts;
  } catch {
    return null;
  }
}

const DOM_INDEX: Record<CronFormat, number> = { unix: 2, github: 2, quartz: 3, aws: 2 };
const MONTH_INDEX: Record<CronFormat, number> = { unix: 3, github: 3, quartz: 4, aws: 3 };
const DOW_INDEX: Record<CronFormat, number> = { unix: 4, github: 4, quartz: 5, aws: 4 };

/** Plain-English gotchas for an expression that already parsed successfully. */
export function getWarnings(expression: string, format: CronFormat, nextDates: Date[]): string[] {
  const warnings: string[] = [];
  const fields = splitFields(expression.trim());

  if (format === 'github' && nextDates.length > 1) {
    const gaps = nextDates.slice(1).map((d, i) => d.getTime() - nextDates[i].getTime());
    if (Math.min(...gaps) < 5 * 60_000) {
      warnings.push('GitHub Actions runs scheduled workflows at most once every 5 minutes, so a tighter schedule will not fire that often.');
    }
  }

  const dom = fields[DOM_INDEX[format]];
  if (/^\d+$/.test(dom) && fields[MONTH_INDEX[format]] === '*') {
    if (dom === '31') warnings.push('Day 31 is skipped in February, April, June, September and November.');
    else if (dom === '30') warnings.push('Day 30 is skipped in February.');
    else if (dom === '29') warnings.push('Day 29 is skipped in February except in leap years.');
  }

  if (format === 'unix') {
    const dow = fields[DOW_INDEX.unix];
    if (!dom.startsWith('*') && !dow.startsWith('*')) {
      warnings.push('Day-of-month and day-of-week are both set. Classic cron runs when either one matches, not only when both do.');
    }
  }

  return warnings;
}
