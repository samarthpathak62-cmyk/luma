import { parseRatingKey, parseRatingValue } from './ratings';

describe('ratings validation', () => {
  it('accepts only movie/tv numeric keys', () => {
    expect(parseRatingKey('movie:123')).toBe('movie:123');
    expect(parseRatingKey('tv:9')).toBe('tv:9');
    [
      'person:1',
      'movie:',
      'movie:12a',
      'movie:1234567890',
      '../x',
      5,
      null,
    ].forEach((v) => expect(parseRatingKey(v)).toBeNull());
  });
  it('accepts integers 1-5 only', () => {
    [1, 2, 3, 4, 5].forEach((v) => expect(parseRatingValue(v)).toBe(v));
    [0, 6, 2.5, '4', NaN, null].forEach((v) =>
      expect(parseRatingValue(v)).toBeNull(),
    );
  });
});
