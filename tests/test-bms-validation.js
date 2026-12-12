'use strict';
const assert = require('node:assert/strict');
const { isValidISODate, isValidISODateTime, hasAtMostTwoDecimalPlaces } = require('../lib/bms-validation');

for (const value of ['2024-02-29', '2026-12-11', '2000-02-29']) assert.equal(isValidISODate(value), true, `${value} should be a real date`);
for (const value of ['2025-02-29', '2026-02-30', '2026-13-01', '2026-4-01', '', null]) assert.equal(isValidISODate(value), false, `${value} should be rejected`);
for (const value of ['2026-12-11T10:30:00.000Z', '2024-02-29T23:59:59+03:00', '2026-12-11T10:30Z']) assert.equal(isValidISODateTime(value), true, `${value} should be a valid timestamp`);
for (const value of ['2026-02-30T10:30:00Z', '2026-12-11T24:00:00Z', '2026-12-11T10:60:00Z', '2026-12-11 10:30:00Z', '2026-12-11T10:30:00+15:00', '2026-12-11T10:30:00']) assert.equal(isValidISODateTime(value), false, `${value} should be rejected`);
for (const value of [0.01, 1, 1.25, 0.1 + 0.2, 999999999999]) assert.equal(hasAtMostTwoDecimalPlaces(value), true, `${value} should be accepted`);
for (const value of [1.234, NaN, Infinity, -Infinity]) assert.equal(hasAtMostTwoDecimalPlaces(value), false, `${value} should be rejected`);
console.log('TT-BMS date and money validation checks passed.');
