import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCSV } from '../src/csv.js';

test('lit des lignes simples', () => {
  assert.deepEqual(parseCSV('a,b\n1,2'), [['a', 'b'], ['1', '2']]);
});

test('gère guillemets, virgules et guillemets doublés, avec CRLF', () => {
  assert.deepEqual(parseCSV('"Fish, chips","dit ""bonjour"""\r\n'), [['Fish, chips', 'dit "bonjour"']]);
});

test('garde un retour à la ligne dans un champ entre guillemets', () => {
  assert.deepEqual(parseCSV('"ligne1\nligne2",x'), [['ligne1\nligne2', 'x']]);
});

test('retire le BOM et les lignes vides ou faites de champs vides', () => {
  assert.deepEqual(parseCSV('﻿a\n\n,\nb'), [['a'], ['b']]);
});
