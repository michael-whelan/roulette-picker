import {
    parseGroupJson,
    exportFileName,
    GroupParseError,
} from './io.ts';

const validJson = JSON.stringify({
  title: 'Dev team',
  options: [
    { name: 'Alice', imageUrl: 'https://example.com/a.png' },
    { name: 'Bob', imageUrl: '' },
  ],
});

test('parseGroupJson accepts a valid group', () => {
  expect(parseGroupJson(validJson)).toEqual({
    title: 'Dev team',
    options: [
      { name: 'Alice', imageUrl: 'https://example.com/a.png' },
      { name: 'Bob', imageUrl: '' },
    ],
  });
});

test.each([
  ['not json', 'Not valid JSON.'],
  ['non-object', '[1, 2]'],
  ['missing title', '{"options": []}'],
  ['non-string title', '{"title": 5, "options": []}'],
  ['missing options', '{"title": "x"}'],
  ['non-array options', '{"title": "x", "options": {}}'],
  ['option missing name', '{"title": "x", "options": [{"imageUrl": ""}]}'],
  ['insecure image url', '{"title": "x", "options": [{"name": "A", "imageUrl": "http://example.com/a.png"}]}'],
])('parseGroupJson rejects %s', (label, text) => {
  expect(() => parseGroupJson(text)).toThrow(GroupParseError);
});

test('parseGroupJson enforces the option cap', () => {
  const options = Array.from({ length: 51 }, (_, i) => ({ name: `P${i}`, imageUrl: '' }));
  expect(() => parseGroupJson(JSON.stringify({ title: 'big', options }))).toThrow(GroupParseError);
  const cap = Array.from({ length: 50 }, (_, i) => ({ name: `P${i}`, imageUrl: '' }));
  expect(parseGroupJson(JSON.stringify({ title: 'cap', options: cap })).options).toHaveLength(50);
});

test('exportFileName sanitises the title', () => {
  expect(exportFileName('Dev team!')).toBe('Dev-team.json');
  expect(exportFileName('  ')).toBe('group.json');
});
