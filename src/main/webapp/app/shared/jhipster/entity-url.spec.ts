import { describe, expect, it } from 'vitest';

import { entityUrl } from './entity-url';

describe('entityUrl', () => {
  it('should add the id to the url of the resource', () => {
    expect(entityUrl('api/books', 42)).toBe('api/books/42');
  });

  it('should encode the characters of the id a url reserves', () => {
    expect(entityUrl('api/books', 'a/b?c#d e')).toBe('api/books/a%2Fb%3Fc%23d%20e');
  });

  it('should add each part of a composite id as a path segment, encoded', () => {
    expect(entityUrl('api/order-lines', 7, 'a/b')).toBe('api/order-lines/7/a%2Fb');
  });
});
