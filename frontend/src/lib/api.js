const baseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:4000').replace(/\/$/, '');

export async function apiRequest(path, { key = '', method = 'GET', body, signal } = {}) {
  let response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method,
      signal,
      headers: {
        'Content-Type': 'application/json',
        ...(key ? { 'X-Access-Key': key } : {})
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {})
    });
  } catch {
    throw new Error('No se pudo conectar con el servidor. Comprueba que la API esté disponible.');
  }
  if (response.status === 204) return null;
  let result;
  try { result = await response.json(); }
  catch { throw new Error('El servidor devolvió una respuesta no válida.'); }
  if (!response.ok) throw new Error(result.error || 'Ocurrió un error al realizar la solicitud.');
  return result;
}
