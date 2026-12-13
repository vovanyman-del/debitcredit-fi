import assert from 'node:assert/strict'
import test from 'node:test'
import { completedPercent, observeProgress, remainingTime, startEstimate } from './eta.ts'

const pdf = { name: 'journal.pdf', size: 7_451_802 }
const page = (done, total = 300) => ({ file: pdf.name, phase: 'pages', done, total, unit: 'page' })
const finished = { file: pdf.name, phase: 'done', done: 1, total: 1, unit: 'file' }

test('with steady progress the remaining time decreases and progress never decreases', () => {
  let state = startEstimate([pdf], 0)
  const fraction = completedPercent(state)
  assert.equal(fraction, 0)
  state = observeProgress(state, 0, page(0, 3000), 0)
  let seconds = remainingTime(state, 0)
  let percent = completedPercent(state)
  for (let count = 300; count < 3000; count += 300) {
    const now = count / 0.32
    state = observeProgress(state, 0, page(count, 3000), now)
    const next = remainingTime(state, now, seconds)
    assert.ok(next <= seconds)
    assert.ok(completedPercent(state) >= percent)
    seconds = next
    percent = completedPercent(state)
  }
  state = observeProgress(state, 0, { file: pdf.name, phase: 'rows', done: 80, total: 100, unit: 'byte' }, 12_000)
  assert.ok(remainingTime(state, 12_000, seconds) < 3)
})

test('an unfinished file and a stalled final check always show a positive time', () => {
  let state = startEstimate([pdf], 0)
  state = observeProgress(state, 0, { ...finished, phase: 'checks' }, 100)
  assert.equal(completedPercent(state), 99)
  assert.equal(remainingTime(state, 90_000), 1)
  state = observeProgress(state, 0, finished, 90_001)
  assert.equal(completedPercent(state), 100)
  assert.equal(remainingTime(state, 90_001), 0)
})

test('the ETA can rise when pages take longer, with a 20% bound per update', () => {
  let state = startEstimate([pdf], 0)
  state = observeProgress(state, 0, page(0), 0)
  state = observeProgress(state, 0, page(30), 100)
  const before = remainingTime(state, 100)
  state = observeProgress(state, 0, page(31), 1800)
  const after = remainingTime(state, 1800, before)
  assert.ok(after > before && after <= before * 1.2)
})

test('queued files contribute to the total until each file finishes', () => {
  const csv = { name: 'journal.csv', size: 8_000_000 }
  const initial = startEstimate([pdf, csv], 0)
  const pdfReady = observeProgress(initial, 0, finished, 1000)
  assert.ok(completedPercent(pdfReady) > 0 && completedPercent(pdfReady) < 100)
  assert.equal(remainingTime(pdfReady, 1000), remainingTime(startEstimate([csv], 0), 0))
  assert.equal(remainingTime(observeProgress(pdfReady, 1, { ...finished, file: csv.name }, 6000), 6000), 0)
})

test('the estimate converges on a recorded 300-page upload trace after 10% of pages', () => {
  // Recorded from check-progress-rates.mjs, from reading through report calculation.
  const trace = [
    [0, 'open', 0, pdf.size, 'byte'], [1, 'open', pdf.size, pdf.size, 'byte'], [3, 'pages', 0, 300, 'page'],
    [105, 'pages', 28, 300, 'page'], [206, 'pages', 61, 300, 'page'], [308, 'pages', 96, 300, 'page'],
    [408, 'pages', 128, 300, 'page'], [511, 'pages', 158, 300, 'page'], [614, 'pages', 189, 300, 'page'],
    [716, 'pages', 226, 300, 'page'], [819, 'pages', 267, 300, 'page'], [919, 'pages', 295, 300, 'page'],
    [928, 'pages', 300, 300, 'page'], [928, 'rows', 0, pdf.size, 'byte'], [1112, 'rows', 157009, pdf.size, 'byte'],
    [1213, 'rows', 4710275, pdf.size, 'byte'], [1286, 'rows', pdf.size, pdf.size, 'byte'], [1286, 'checks', 0, 8, 'file'],
    [1288, 'checks', 4, 8, 'file'], [1289, 'checks', 4, 8, 'file'], [1308, 'checks', 8, 8, 'file'], [1308, 'done', 1, 1, 'file'],
  ]
  let state = startEstimate([pdf], 0)
  let seconds = remainingTime(state, 0)
  for (const [at, phase, done, total, unit] of trace) {
    state = observeProgress(state, 0, { file: pdf.name, phase, done, total, unit }, at)
    seconds = remainingTime(state, at, seconds)
    if (at === 206) {
      const actual = (1308 - at) / 1000
      assert.ok(Math.abs(seconds - actual) / actual <= 0.3)
    }
    if (phase !== 'done') assert.ok(seconds >= 1)
  }
  assert.equal(seconds, 0)
})
