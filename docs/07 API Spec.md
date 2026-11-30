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
{ "predicted_class": "plastic", "confidence": 0.92, "advice": "...", "disposal": "...", "source": "gemini" }
```
Errors: 400 INVALID_INPUT, 429 RATE_LIMITED, 502 UPSTREAM_FAILED.

### POST /api/scans
Request: `{ "imageBase64?": "...", "predicted_class": "...", "confidence": 0.9, "final_class": "..." }`
Response 201: `{ "id": "uuid", "points_awarded": 10 }`

### PATCH /api/scans/:id
Request: `{ "final_class": "metal" }`
Response 200: `{ "id": "uuid", "corrected": true }`

### GET /api/scans?anon_id=...
Response 200: `{ "items": [ { id, predicted_class, final_class, confidence, created_at } ] }`

### GET /api/drop-points
Response 200: `{ "items": [ { id, name, lat, lng, accepted_types, address, verified } ] }`

### POST /api/drop-points (admin)
Request: `{ "name", "lat", "lng", "accepted_types", "address" }`
Response 201: `{ "id": "uuid" }`

### PATCH/DELETE /api/drop-points/:id (admin)
Response 200/204.
## Contoh (curl)
```bash
curl -X POST http://localhost:3000/api/classify \
  -H "Content-Type: application/json" \
  -d "{\"imageBase64\":\"...\"}"
```
