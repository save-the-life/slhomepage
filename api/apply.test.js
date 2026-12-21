'use strict';
// Run with: node --test api/apply.test.js
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { validate } = require('./apply.js');

const base = {
  name: 'Dani Test',
  email: 'dani@example.com',
  country: 'ID',
  wallet: '0x' + 'a'.repeat(40),
  amount: '100-500',
  eligible: true,
  terms: true,
};

test('accepts a well-formed application', () => {
  const v = validate(base, {});
  assert.equal(v.ok, true);
  assert.equal(v.record.wallet, base.wallet);
  assert.equal(v.record.country, 'ID');
});

test('rejects a wallet with a stray extra character instead of truncating it', () => {
  const v = validate({ ...base, wallet: base.wallet + 'b' }, {});
  assert.equal(v.ok, false);
  assert.equal(v.fields.wallet, 'invalid');
});

test('rejects an alpha-3 country code instead of truncating it to alpha-2', () => {
  const v = validate({ ...base, country: 'IDN' }, {});
  assert.equal(v.ok, false);
  assert.equal(v.fields.country, 'required');
});

test('still rejects restricted countries and overlong e-mail', () => {
  assert.equal(validate({ ...base, country: 'US' }, {}).fields.country, 'restricted');
  const longEmail = 'a'.repeat(110) + '@example.com';
  assert.equal(validate({ ...base, email: longEmail }, {}).fields.email, 'invalid');
});
