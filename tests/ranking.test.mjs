// Run with: frun test   (after fnode build)
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { React, lib, draw, act } from './env.mjs';

const Form = lib.default;
const h = React.createElement;

const q = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const click = (element) => act(async () => { element.dispatchEvent(new window.MouseEvent('click', { bubbles: true })); });
const key = (element, name, more = {}) => act(async () => { element.dispatchEvent(new window.KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...more })); });

// The rows as a person reads them: the number of a ranked one, then its words.
const rows = () => all('[data-option]').map(row => row.getAttribute('aria-label'));
const row = (label) => all('[data-option]').find(one => one.getAttribute('aria-label').replace(/^\d+\. /, '') === label);
const ok = () => click(q('.asya-button'));
const message = () => q('.asya-message')?.textContent;

async function show(input, more = {}) {
  const answers = [];
  const screen = await draw(h(Form, { title: 'Q', input, actionAnswer: (value) => answers.push(value), ...more }));
  return { answers, screen };
}

const FOUR = ['Price', 'Quality', 'Speed', 'Support'];

test('picking in order: the first is number 1, and what is ranked stands at the top', async () => {
  const { answers, screen } = await show({ options: FOUR });

  assert.deepEqual(rows(), FOUR, 'nothing is ranked to start with');
  assert.equal(q('[role="group"]').getAttribute('aria-label'), 'Q');
  assert.deepEqual(all('[data-option]').map(one => one.getAttribute('aria-checked')), ['false', 'false', 'false', 'false']);

  await click(row('Speed'));
  await click(row('Price'));
  assert.deepEqual(rows(), ['1. Speed', '2. Price', 'Quality', 'Support']);
  assert.deepEqual(all('.asya-key').map(one => one.textContent.trim()), ['1', '2', '', '']);
  assert.equal(q('[aria-live]').textContent, 'Price is number 2.');

  await ok();
  assert.deepEqual(answers, [['Speed', 'Price']], 'the answer is the ranked values, the first one first');
  await screen.remove();
});

test('picking a ranked option again takes its number away, and the ones after it move up', async () => {
  const { answers, screen } = await show({ options: FOUR });
  for (const label of ['Speed', 'Price', 'Support']) await click(row(label));
  await click(row('Price'));

  assert.deepEqual(rows(), ['1. Speed', '2. Support', 'Price', 'Quality'], 'what is not ranked stands in the order of the options');
  assert.equal(q('[aria-live]').textContent, 'Price is not ranked.');
  await ok();
  assert.deepEqual(answers, [['Speed', 'Support']]);
  await screen.remove();
});

test('a ranked option is moved a place up or down with the buttons beside it', async () => {
  const { answers, screen } = await show({ options: FOUR });
  await click(row('Speed'));
  assert.equal(q('[data-part="up"]'), null, 'one ranked option has nowhere to go');

  for (const label of ['Price', 'Support']) await click(row(label));
  const buttons = (label) => [...row(label).parentElement.querySelectorAll('button')];
  assert.deepEqual(buttons('Speed').map(one => [one.getAttribute('aria-label'), one.disabled]), [['Move Speed up', true], ['Move Speed down', false]]);
  assert.equal(buttons('Support')[1].disabled, true, 'the last one cannot go down');
  assert.equal(buttons('Quality').length, 0, 'an option that is not ranked has no buttons');

  await click(buttons('Support')[0]);
  assert.deepEqual(rows(), ['1. Speed', '2. Support', '3. Price', 'Quality']);
  assert.equal(document.activeElement, buttons('Support')[0], 'the button that was pressed keeps the keyboard');

  await click(buttons('Speed')[1]);
  assert.deepEqual(rows(), ['1. Support', '2. Speed', '3. Price', 'Quality']);
  await ok();
  assert.deepEqual(answers, [['Support', 'Speed', 'Price']]);
  await screen.remove();
});

test('required: every option has to be ranked', async () => {
  const { answers, screen } = await show({ options: ['A', 'B', 'C'], required: true });
  await click(row('B'));
  await ok();
  assert.equal(message(), 'Please put all of them in order.');
  assert.deepEqual(answers, []);

  await click(row('C'));
  await click(row('A'));
  await ok();
  assert.deepEqual(answers, [['B', 'C', 'A']]);
  await screen.remove();
});

test('nothing ranked at all: required and min say so too, and do not send an empty order', async () => {
  let { answers, screen } = await show({ options: ['A', 'B', 'C'], required: true });
  await ok();
  assert.equal(message(), 'Please put all of them in order.');
  assert.deepEqual(answers, []);
  await screen.remove();

  ({ answers, screen } = await show({ options: ['A', 'B', 'C'], min: 1 }));
  await ok();
  assert.equal(message(), 'Please rank at least 1.');
  assert.deepEqual(answers, []);
  await click(row('B'));
  await ok();
  assert.deepEqual(answers, [['B']]);
  await screen.remove();

  ({ answers, screen } = await show({ options: ['A', 'B', 'C'], max: 2, required: true, messages: { min: 'En az {n}.' } }));
  await ok();
  assert.equal(message(), 'En az 2.');
  await screen.remove();
});

test('without required an empty order can be sent; min asks for a few', async () => {
  let { answers, screen } = await show({ options: ['A', 'B', 'C'] });
  await ok();
  assert.deepEqual(answers, [[]]);
  await screen.remove();

  ({ answers, screen } = await show({ options: ['A', 'B', 'C'], min: 2, messages: { min: 'En az {n} tane.' } }));
  await click(row('A'));
  await ok();
  assert.equal(message(), 'En az 2 tane.');
  await click(row('C'));
  await ok();
  assert.deepEqual(answers, [['A', 'C']]);
  await screen.remove();
});

test('max: only so many can be ranked, and required then means that many', async () => {
  const { answers, screen } = await show({ options: ['A', 'B', 'C', 'D'], max: 2, required: true });
  await click(row('C'));
  await ok();
  assert.equal(message(), 'Please rank at least 2.');

  await click(row('A'));
  assert.deepEqual(all('[data-option]').map(one => one.getAttribute('aria-disabled')), [null, null, 'true', 'true'], 'the rest cannot be picked');
  await click(row('D'));
  assert.deepEqual(rows(), ['1. C', '2. A', 'B', 'D']);

  // Giving a number back opens the rest again.
  await click(row('C'));
  assert.deepEqual(all('[data-option]').map(one => one.getAttribute('aria-disabled')), [null, null, null, null]);
  await click(row('D'));
  await ok();
  assert.deepEqual(answers, [['A', 'D']]);
  await screen.remove();
});

test('max without required: fewer can be sent', async () => {
  const { answers, screen } = await show({ options: ['A', 'B', 'C', 'D'], max: 3 });
  await click(row('B'));
  await ok();
  assert.deepEqual(answers, [['B']]);
  await screen.remove();
});

test('options with a value, a label and a second line; an order to start with', async () => {
  const changes = [];
  const { answers, screen } = await show({
    options: [{ value: 'tea', label: 'Tea', description: 'Black' }, { value: 'coffee', label: 'Coffee' }, { value: 'water', label: 'Water' }],
    value: ['coffee', 'nothing', 'tea', 'coffee'],
    onChange: (change) => changes.push(change.value)
  });

  assert.deepEqual(rows(), ['1. Coffee', '2. Tea', 'Water'], 'what is not an option, or is there twice, is left out');
  assert.equal(row('Tea').querySelector('.asya-label').textContent, 'Black');
  await click(row('Water'));
  assert.deepEqual(changes, [['coffee', 'tea', 'water']]);
  await ok();
  assert.deepEqual(answers, [['coffee', 'tea', 'water']], 'the answer has the values, not the labels');
  await screen.remove();
});

test('the keyboard: arrows go from row to row, Space ranks, Alt with an arrow moves the row', async () => {
  const { answers, screen } = await show({ options: FOUR });
  row('Price').focus();
  await key(document.activeElement, 'ArrowDown');
  assert.equal(document.activeElement, row('Quality'));
  await key(document.activeElement, ' ');
  assert.deepEqual(rows(), ['1. Quality', 'Price', 'Speed', 'Support']);
  assert.equal(document.activeElement, row('Quality'), 'the row keeps the keyboard where it went');

  await key(document.activeElement, 'ArrowUp');
  assert.equal(document.activeElement, row('Support'), 'from the first row up is the last');
  await key(document.activeElement, 'Enter');
  assert.deepEqual(rows(), ['1. Quality', '2. Support', 'Price', 'Speed'], 'Enter on a row that is not ranked ranks it');
  assert.deepEqual(answers, []);

  await key(document.activeElement, 'ArrowUp', { altKey: true });
  assert.deepEqual(rows(), ['1. Support', '2. Quality', 'Price', 'Speed']);
  assert.equal(document.activeElement, row('Support'));

  // Enter on a ranked row is left to the frame, which sends.
  await key(document.activeElement, 'Enter');
  assert.deepEqual(answers, [['Support', 'Quality']]);
  await screen.remove();
});

test('other words for what the form says itself', async () => {
  const { screen } = await show({ options: ['A', 'B'], value: ['A', 'B'], labels: { up: '{label} yukarı', ranked: '{label}: {n}.' } });
  assert.equal(q('[data-part="up"]').getAttribute('aria-label'), 'A yukarı');
  await click(all('[data-part="down"]')[0]);
  assert.equal(q('[aria-live]').textContent, 'A: 2.');
  await screen.remove();
});
