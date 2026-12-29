import test from 'node:test'
import assert from 'node:assert/strict'
import { PERMANENT_FDI, fdiToUniversal, universalToFdi, fdiToPalmer, palmerToFdi, capaDeMalla } from '../src/data/dental.js'

test('Los 32 dientes conservan su identidad en Universal y Palmer', () => {
  assert.equal(PERMANENT_FDI.length, 32)
  for (const fdi of PERMANENT_FDI) {
    assert.equal(universalToFdi(fdiToUniversal(fdi)), fdi)
    assert.equal(palmerToFdi(fdiToPalmer(fdi)), fdi)
  }
  assert.deepEqual([18, 11, 21, 28, 38, 31, 41, 48].map(fdiToUniversal), [1, 8, 9, 16, 17, 24, 25, 32])
  assert.deepEqual([11, 21, 31, 41].map(fdiToPalmer), ['UR1', 'UL1', 'LL1', 'LR1'])
})

test('Rechaza numeraciones fuera de la dentición permanente', () => {
  for (const n of [10, 19, 49, 51, 11.5, NaN]) assert.throws(() => fdiToUniversal(n))
  for (const n of [0, 33, 1.5, NaN]) assert.throws(() => universalToFdi(n))
  assert.equal(palmerToFdi(' ur 6 '), 16)
  assert.equal(palmerToFdi('UR9'), null)
})

test('Agrupa las capas originales sin confundir conductos y pulpa', () => {
  const casos = { 'enamel-11': 'esmalte', 'dentin-coronal-11': 'dentina', 'dentin-radicular-48': 'dentina', 'cementum-21': 'cemento', 'pdl-31': 'pdl', 'pulp-chamber-18': 'pulpa', 'canal-mesiobuccal-18': 'conductos', 'canal-mesial-1-36': 'conductos' }
  for (const [raw, capa] of Object.entries(casos)) assert.equal(capaDeMalla(raw), capa)
  assert.equal(capaDeMalla('enamel-11.001'), 'esmalte')
  assert.equal(capaDeMalla('unknown'), null)
})
