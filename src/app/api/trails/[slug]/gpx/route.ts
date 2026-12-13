// Map sketches are unsuitable for navigation. Only independently reviewed
// routes with separately checked files may be offered here in future.
export function GET() {
  return Response.json(
    { code: 'NO_VERIFIED_TRACK' },
    { status: 404, headers: { 'Cache-Control': 'no-store' } },
  )
}
