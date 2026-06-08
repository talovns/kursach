import { describe, expect, it } from 'vitest';
import { getGroupStatus, isActiveGroup, isCompletedGroup } from './groupStatus.js';

describe('group status helpers', () => {
  const current = '2026-06-08';

  it('marks a future ascent as planned', () => {
    const status = getGroupStatus({ start_date: '2026-06-10', end_date: '2026-06-14' }, current);

    expect(status.id).toBe('planned');
    expect(status.label).toBe('Запланировано');
  });

  it('marks an ascent with current date inside interval as active', () => {
    const group = { start_date: '2026-06-08', end_date: '2026-06-14' };

    expect(getGroupStatus(group, current).id).toBe('active');
    expect(isActiveGroup(group, current)).toBe(true);
  });

  it('marks an ascent as completed only after end date', () => {
    const group = { start_date: '2026-06-01', end_date: '2026-06-07' };

    expect(getGroupStatus(group, current).id).toBe('done');
    expect(isCompletedGroup(group, current)).toBe(true);
  });
});
