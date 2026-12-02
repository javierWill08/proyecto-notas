const server = require('../src/server');

let baseUrl;

beforeAll(async () => {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  baseUrl = `http://127.0.0.1:${address.port}`;
});

afterAll(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

async function get(path, options) {
  const response = await fetch(`${baseUrl}${path}`, options);
  return {
    status: response.status,
    body: await response.json(),
  };
}

describe('API HTTP', () => {
  test('GET / devuelve el mensaje de bienvenida', async () => {
    await expect(get('/')).resolves.toEqual({
      status: 200,
      body: { mensaje: 'API de notas CESA7000' },
    });
  });

  test('GET /media calcula la media y el estado de aprobado', async () => {
    await expect(get('/media?notas=5,7,9')).resolves.toEqual({
      status: 200,
      body: { media: 7, aprobado: true },
    });
  });

  test('GET /media informa cuando la media no es aprobada', async () => {
    await expect(get('/media?notas=0,4')).resolves.toEqual({
      status: 200,
      body: { media: 2, aprobado: false },
    });
  });

  test.each([
    ['/media', 'Hace falta al menos una nota'],
    ['/media?notas=', 'Hace falta al menos una nota'],
    ['/media?notas=1,,2', 'La nota debe ser un número entre 0 y 10'],
    ['/media?notas=11', 'La nota debe ser un número entre 0 y 10'],
  ])('GET %s devuelve un error 400 con el mensaje esperado', async (path, error) => {
    await expect(get(path)).resolves.toEqual({
      status: 400,
      body: { error },
    });
  });

  test('GET /calificacion clasifica una nota válida', async () => {
    await expect(get('/calificacion?nota=7.5')).resolves.toEqual({
      status: 200,
      body: { nota: 7.5, calificacion: 'Notable' },
    });
  });

  test.each([
    ['/calificacion', 'La nota debe ser un número entre 0 y 10'],
    ['/calificacion?nota=abc', 'La nota debe ser un número entre 0 y 10'],
    ['/calificacion?nota=-1', 'La nota debe ser un número entre 0 y 10'],
  ])('GET %s devuelve un error 400 con el mensaje esperado', async (path, error) => {
    await expect(get(path)).resolves.toEqual({
      status: 400,
      body: { error },
    });
  });

  test('una ruta inexistente devuelve un error 404', async () => {
    await expect(get('/no-existe')).resolves.toEqual({
      status: 404,
      body: { error: 'Ruta no encontrada' },
    });
  });

  test('un método distinto de GET devuelve un error 405', async () => {
    await expect(get('/', { method: 'POST' })).resolves.toEqual({
      status: 405,
      body: { error: 'Método no permitido' },
    });
  });
});
