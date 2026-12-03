# 07 API Spec

## Error format
```
{ "error": { "code": "INVALID_INPUT|UNAUTHORIZED|NOT_FOUND|RATE_LIMITED|UPSTREAM_FAILED|INTERNAL", "message": "..." } }
```

## Endpoints

### POST /api/classify
Request: `{ "imageBase64": "string" }`
Response 200:
```
{
  "predicted_class": "plastic",
  "confidence": 0.92,
  "advice": "...",
  "disposal": "...",
  "source": "gemini",
  "scan_id": "uuid | null",
  "points_awarded": 10,
  "points_limited": false,
  "saved": true
}
```
- Scan disimpan **server-side** oleh endpoint ini memakai service role.
- `unknown` / confidence < 0.35 tidak disimpan dan tidak memberi poin.
- Maksimal 50 scan berpoin per 24 jam per user.
- Errors: 400 INVALID_INPUT, 429 RATE_LIMITED, 500 INTERNAL.

### GET /api/scans
Header: `Authorization: Bearer <supabase access token>`
Response 200: `{ "items": [ { id, predicted_class, final_class, confidence, created_at } ] }`

> POST /api/scans sengaja dihapus. Client tidak boleh membuat scan/poin sendiri.

### PATCH /api/scans/:id
Request: `{ "final_class": "metal" }`
Response 200: `{ "id": "uuid", "corrected": true }`

### GET /api/drop-points
Response 200:
```
{ "items": [ { id, name, lat, lng, kind, accepted_types, address, verified } ] }
```
`kind`: `collection_point` | `reference`.

### POST /api/drop-points (admin)
Header: `x-admin-token: <ADMIN_TOKEN>`
Request: `{ "name", "lat", "lng", "kind", "accepted_types", "address" }`
Response 201: `{ "id": "uuid" }`

### PATCH/DELETE /api/drop-points/:id (admin)
Header: `x-admin-token: <ADMIN_TOKEN>`
Response 200/204.

## Contoh (curl)
```bash
curl -X POST http://localhost:3000/api/classify \
  -H "Content-Type: application/json" \
  -d "{\"imageBase64\":\"...\"}"
```