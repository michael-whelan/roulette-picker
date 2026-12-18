import {
    saveGroup,
    loadGroups,
    deleteGroup,
    setLastGroupId,
    loadLastGroupId,
    findDuplicateGroup,
    groupToState,
} from './storage.ts';

// jsdom does not implement crypto.subtle / TextEncoder; use Node's.
if (!global.crypto || !global.crypto.subtle) {
  global.crypto = require('crypto').webcrypto;
}
if (typeof global.TextEncoder === 'undefined') {
  global.TextEncoder = require('util').TextEncoder;
}

const group = (id, title, options) => ({
  id,
  title,
  options,
  updatedAt: Date.now(),
  hash: 'placeholder',
});

const wheel = (title, names) => ({
  title,
  options: names.map((name) => ({ name, imageUrl: '' })),
});

beforeEach(() => {
  localStorage.clear();
});

test('save/load/delete round-trips a group', () => {
  saveGroup(group('g1', 'Dev team', [{ name: 'Alice', imageUrl: '' }]));
  expect(loadGroups().g1.title).toBe('Dev team');

  deleteGroup('g1');
  expect(loadGroups()).toEqual({});
});

test('findDuplicateGroup matches equivalent normalised wheels', async () => {
  saveGroup({
    ...group('g1', 'Dev team', [{ name: 'Alice', imageUrl: '' }]),
    hash: await (async () => {
      const { groupHash } = require('./storage.ts');
      return groupHash(wheel('Dev team', ['Alice']));
    })(),
  });

  const duplicate = await findDuplicateGroup(
    wheel(' Dev team ', [' Alice ']),
    loadGroups()
  );
  expect(duplicate && duplicate.id).toBe('g1');

  const different = await findDuplicateGroup(
    wheel('Product', ['Bob']),
    loadGroups()
  );
  expect(different).toBeNull();
});

test('last-used group id is remembered', () => {
  expect(loadLastGroupId()).toBeNull();
  setLastGroupId('g1');
  expect(loadLastGroupId()).toBe('g1');
});

test('groupToState strips storage-only fields', () => {
  const state = groupToState(group('g1', 'Dev team', [{ name: 'Alice', imageUrl: '' }]));
  expect(state).toEqual({ title: 'Dev team', options: [{ name: 'Alice', imageUrl: '' }] });
});
