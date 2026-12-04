// GET /api/geo — cidade do visitante pelo cabeçalho da própria Vercel (sem serviço externo).
export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  let city = '';
  try { city = decodeURIComponent(String(req.headers['x-vercel-ip-city'] || '')); } catch { city = ''; }
  const region = String(req.headers['x-vercel-ip-country-region'] || '');
  res.status(200).json(city ? { city: city.slice(0, 60), region: region.slice(0, 10) } : {});
}
