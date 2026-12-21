'use strict';
// Run: node --test test/apply.test.js
const test = require('node:test');
const assert = require('node:assert');
const { validate } = require('../api/apply.js');

const body = {
  name: 'Test User',
  email: 't@example.com',
  country: 'ID',
  wallet: '0x' + '1'.repeat(40),
  amount: '100-500',
  eligible: true,
  terms: true,
};

test('accepts unrestricted declared country and IP country', () => {
  assert.equal(validate(body, { ipCountry: 'ID' }).ok, true);
});

test('rejects restricted declared country', () => {
  const v = validate({ ...body, country: 'US' }, { ipCountry: 'ID' });
  assert.equal(v.ok, false);
  assert.equal(v.fields.country, 'restricted');
});

test('rejects restricted IP country even when another country is declared', () => {
  const v = validate(body, { ipCountry: 'US' });
  assert.equal(v.ok, false);
  assert.equal(v.fields.country, 'restricted');
});

test('still accepts when IP country is unknown', () => {
  assert.equal(validate(body, {}).ok, true);
});
