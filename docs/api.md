# API Reference

CampusHub API is versioned under `/api/v1`.

Base URL (development): `http://localhost:3000/api/v1`

## Endpoints

### Health Check

Check whether the API is running.

```
GET /api/v1/health
```

**Response** `200 OK`

```json
{
  "success": true,
  "message": "CampusHub API is running",
  "version": "v1"
}
```

## Conventions

- All endpoints are prefixed with `/api/v1`
- JSON request and response bodies
- Structured logging via Pino on the server

## Future Documentation

Additional endpoints will be documented here as modules are implemented.
