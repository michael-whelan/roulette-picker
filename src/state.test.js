import { wheelEntries, defaultState, MAX_OPTIONS } from './state.ts';

test('wheelEntries ignores options with empty names', () => {
  const state = {
    title: 'Test',
    options: [
      { name: 'Alice', imageUrl: '' },
      { name: '   ', imageUrl: 'https://example.com/a.png' },
      { name: 'Bob', imageUrl: 'http://insecure.example.com/b.png' },
    ],
  };

  const entries = wheelEntries(state);
  expect(entries.map((entry) => entry.wheel.option)).toEqual(['Alice', 'Bob']);
});

test('wheelEntries only passes through https image URLs', () => {
  const state = {
    title: 'Test',
    options: [
      { name: 'Secure', imageUrl: 'https://example.com/a.png' },
      { name: 'Insecure', imageUrl: 'http://example.com/b.png' },
    ],
  };

  const [secure, insecure] = wheelEntries(state).map((entry) => entry.wheel);
  expect(secure.image).toEqual({ uri: 'https://example.com/a.png' });
  expect(insecure.image).toBeNull();
});

test('default state starts with one empty option under the cap', () => {
  const state = defaultState();
  expect(state.options).toHaveLength(1);
  expect(MAX_OPTIONS).toBe(50);
});
