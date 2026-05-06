# Unikart Backend

FastAPI backend packaged for AWS Lambda with Mangum and exposed through API Gateway HTTP API.

## Live API

```text
https://mypg9zg1zi.execute-api.eu-north-1.amazonaws.com
```

## Test endpoints

```text
GET https://mypg9zg1zi.execute-api.eu-north-1.amazonaws.com/
GET https://mypg9zg1zi.execute-api.eu-north-1.amazonaws.com/items
```

Expected current responses:

```json
{"message":"Unikart API running"}
```

```json
[]
```

## Stack

- FastAPI
- Mangum
- AWS Lambda
- API Gateway HTTP API
- Python dependencies from `requirements.txt`

## Main files

```text
app/main.py          FastAPI app and Lambda handler
requirements.txt     Backend Python dependencies
build-lambda.ps1     Packaging helper for Lambda deployment
```

## Lambda handler

```text
app.main.handler
```

## Current routes

```text
GET /       Health/root response
GET /items  Items list response
```

## Local development

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Local URL:

```text
http://localhost:8000
```

## Deployment notes

- Build Lambda packages in a Linux-compatible environment such as AWS CloudShell when native dependencies are included.
- Keep generated build directories and zip files out of Git.
- After updating Lambda code, confirm API Gateway routes still point to the correct Lambda integration.

## Frontend consumer

The deployed frontend uses this API base URL:

```text
https://mypg9zg1zi.execute-api.eu-north-1.amazonaws.com
```

Frontend URL:

```text
https://d2x0gmu4z9nknt.cloudfront.net
```
