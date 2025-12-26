const express = require('express');
const router = express.Router();
const US_STATES = require('../config/usStates');
const { INCOME_SOURCES, EMPLOYMENT_TYPES, PAY_FREQUENCIES } = require('../config/constants');

const formatLabel = (value) => {
  return value
    .replace(/_/g, ' ')
    .replace(/(\d+)/g, '$1 ')
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
    .replace(/W 2/g, 'W-2')
    .replace(/1099/g, '1099')
    .replace(/401 K/g, '401(k)')
    .trim();
};

router.get('/states', (req, res) => {
  res.json({ states: US_STATES });
});

router.get('/income-sources', (req, res) => {
  const sources = INCOME_SOURCES.map(source => ({
    value: source,
    label: formatLabel(source)
  }));
  res.json({ incomeSources: sources });
});

router.get('/employment-types', (req, res) => {
  const types = EMPLOYMENT_TYPES.map(type => ({
    value: type,
    label: formatLabel(type)
  }));
  res.json({ employmentTypes: types });
});

router.get('/pay-frequencies', (req, res) => {
  const frequencies = PAY_FREQUENCIES.map(freq => ({
    value: freq,
    label: formatLabel(freq)
  }));
  res.json({ payFrequencies: frequencies });
});

module.exports = router;
