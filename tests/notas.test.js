const { media, aprobado, calificacion } = require('../src/notas');

describe('media', () => {
  test('calcula la media de varias notas', () => {
    expect(media([5, 7, 9])).toBe(7);
  });

  test('redondea la media a dos decimales', () => {
    expect(media([1, 2, 2])).toBe(1.67);
  });

  test.each([null, '5,7,9'])('rechaza una entrada que no es una lista: %p', (notas) => {
    expect(() => media(notas)).toThrow('Hace falta al menos una nota');
  });

  test('rechaza una lista vacía', () => {
    expect(() => media([])).toThrow('Hace falta al menos una nota');
  });

  test('rechaza una nota inválida dentro de la lista', () => {
    expect(() => media([5, 11])).toThrow('La nota debe ser un número entre 0 y 10');
  });
});

describe('aprobado', () => {
  test.each([
    [0, false],
    [4.99, false],
    [5, true],
    [10, true],
  ])('para la nota %p devuelve %p', (nota, resultado) => {
    expect(aprobado(nota)).toBe(resultado);
  });
});

describe('calificacion', () => {
  test.each([
    [0, 'Suspenso'],
    [4.99, 'Suspenso'],
    [5, 'Aprobado'],
    [5.99, 'Aprobado'],
    [6, 'Bien'],
    [6.99, 'Bien'],
    [7, 'Notable'],
    [8.99, 'Notable'],
    [9, 'Sobresaliente'],
    [10, 'Sobresaliente'],
  ])('para la nota %p devuelve %s', (nota, resultado) => {
    expect(calificacion(nota)).toBe(resultado);
  });
});

describe('validación de notas', () => {
  test.each(['7', null, undefined, NaN, -0.01, 10.01])(
    'rechaza el valor %p',
    (nota) => {
      expect(() => aprobado(nota)).toThrow('La nota debe ser un número entre 0 y 10');
    },
  );
});
