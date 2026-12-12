import { describe, expect, it } from 'vitest';
import {
  formatMinutes,
  poiCategory,
  publicationLabel,
  reportStatusLabel,
  themeLabel
} from './shared/visuals';

describe('visuals', () => {
  it('traduce duraciones a texto legible', () => {
    expect(formatMinutes(45)).toBe('45 min');
    expect(formatMinutes(90)).toBe('1 h 30 min');
    expect(formatMinutes(120)).toBe('2 h');
    expect(formatMinutes(undefined)).toBe('Duración libre');
  });

  it('etiqueta categorías, temas y estados', () => {
    expect(poiCategory('plaza').label).toBe('Plazas');
    expect(poiCategory('inexistente').value).toBe('otro');
    expect(themeLabel('casonas')).toBe('Casonas');
    expect(reportStatusLabel('resolved')).toBe('Resuelto');
    expect(publicationLabel('draft')).toBe('Borrador');
  });
});
