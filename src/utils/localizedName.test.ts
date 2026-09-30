import { describe, expect, it } from 'vitest';
import { nameSort, pickName } from './localizedName';

/** GL: names show in the screen's language, and fall back to the other one when missing. */
describe('pickName', () => {
  it('shows the Arabic name on an Arabic screen and the English name on an English one', () => {
    expect(pickName('ar', 'حليب', 'Milk')).toBe('حليب');
    expect(pickName('en', 'حليب', 'Milk')).toBe('Milk');
  });

  it('shows the English name on an Arabic screen for records from before Arabic names existed', () => {
    expect(pickName('ar', null, 'Old Tea')).toBe('Old Tea');
  });

  it('shows the Arabic name on an English screen when no English name was given', () => {
    expect(pickName('en', 'شاي', null)).toBe('شاي');
    expect(pickName('en', 'شاي', '')).toBe('شاي');
  });
});

describe('nameSort', () => {
  it('sorts lists by the name in the screen language', () => {
    expect(nameSort('ar')).toBe('nameAr,asc');
    expect(nameSort('en')).toBe('nameEn,asc');
  });
});
