import { describe, expect, it } from 'vitest';
import { filterByTrigrams, trigrams } from './trigramSearch.js';

describe('trigram search', () => {
  it('splits text into trigrams', () => {
    expect([...trigrams('Иван')]).toContain('ива');
  });

  it('finds climbers by partial name', () => {
    const climbers = [
      { id: 1, full_name: 'Иванов Иван Иванович' },
      { id: 2, full_name: 'Петрова Анна Сергеевна' },
    ];

    const result = filterByTrigrams(climbers, 'Иван', (climber) => climber.full_name);

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(1);
  });
});
