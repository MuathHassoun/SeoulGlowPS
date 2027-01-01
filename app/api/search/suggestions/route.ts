import { getBrandSuggestions, getProductSuggestions } from '@/lib/products';

export async function GET(request: Request) {
  const term = new URL(request.url).searchParams.get('q')?.trim() ?? '';
  if (term.length > 100) return Response.json({ searches: [], brands: [] });
  if (term.length === 1) return Response.json({ searches: [], brands: [] });

  const [searches, brands] = await Promise.all([
    getProductSuggestions(term),
    getBrandSuggestions(term),
  ]);
  return Response.json({ searches, brands }, {
    headers: { 'Cache-Control': 'private, no-store' },
  });
}
