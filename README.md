# Unikart Campus E-Commerce Platform

Unikart is a campus marketplace for MUST students. The current deployed version uses a serverless AWS architecture with a Vite + React frontend, FastAPI backend, API Gateway, Lambda, CloudFront, S3, and Amazon Cognito Hosted UI authentication.

## Live links

- **Frontend application:** https://d2x0gmu4z9nknt.cloudfront.net
- **Backend API base URL:** https://mypg9zg1zi.execute-api.eu-north-1.amazonaws.com
- **API health check:** https://mypg9zg1zi.execute-api.eu-north-1.amazonaws.com/
- **Items endpoint:** https://mypg9zg1zi.execute-api.eu-north-1.amazonaws.com/items
- **Cognito Hosted UI domain:** https://eu-north-1eqaj4dk38.auth.eu-north-1.amazoncognito.com
- **Direct Cognito login test:** https://eu-north-1eqaj4dk38.auth.eu-north-1.amazoncognito.com/oauth2/authorize?client_id=4g28rbg9v44rq8edq8bhac1417&response_type=code&scope=email+openid+phone&redirect_uri=https%3A%2F%2Fd2x0gmu4z9nknt.cloudfront.net

## Current architecture

- **Frontend:** React 18, Vite, TypeScript, React Router, Axios
- **Frontend hosting:** Amazon S3 + Amazon CloudFront
- **Backend:** FastAPI + Mangum
- **Backend hosting:** AWS Lambda behind API Gateway HTTP API
- **Authentication:** Amazon Cognito Hosted UI with OIDC authorization code flow
- **Region:** eu-north-1

## Cognito configuration

- **User Pool ID:** `eu-north-1_EqaJ4dK38`
- **App Client ID:** `4g28rbg9v44rq8edq8bhac1417`
- **OIDC authority:** `https://cognito-idp.eu-north-1.amazonaws.com/eu-north-1_EqaJ4dK38`
- **Hosted UI domain:** `https://eu-north-1eqaj4dk38.auth.eu-north-1.amazoncognito.com`
- **Callback URL:** `https://d2x0gmu4z9nknt.cloudfront.net`
- **Sign-out URL:** `https://d2x0gmu4z9nknt.cloudfront.net`
- **Scopes:** `openid`, `email`, `phone`
- **OAuth flow:** Authorization code grant

In Cognito, keep both callback/sign-out variants configured:

```text
https://d2x0gmu4z9nknt.cloudfront.net
https://d2x0gmu4z9nknt.cloudfront.net/
```

## Repository structure

```text
backend/
  app/main.py              FastAPI Lambda entry point
  requirements.txt         Python Lambda dependencies
  build-lambda.ps1         Helper script for Lambda packaging
  README.md                Backend notes

frontend/
  src/main.tsx             React entry point
  src/App.tsx              Main routes and auth/cart behavior
  src/auth/oidcConfig.ts   Cognito OIDC configuration
  src/api/client.ts        Axios API client
  src/pages/               Marketplace, cart, auth, sell pages
  src/components/          Navigation and shared UI
  README.md                Frontend notes
```

## Frontend features

- Campus marketplace product grid with sample fallback items
- Search and category filtering
- Cart management
- Login/register through Cognito Hosted UI
- Logged-in user display in navigation
- Add-to-cart requires sign-in/register
- Mobile responsive navigation, cards, buttons, and modals
- Static hosting friendly routing via `HashRouter`

## Backend API

Current minimal deployed API:

```text
GET /       -> {"message": "Unikart API running"}
GET /items  -> []
```

Lambda handler:

```text
app.main.handler
```

## Local frontend setup

```bash
cd frontend
npm install
npm run dev
```

Production build:

```bash
cd frontend
npm run build
```

## Local backend setup

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## Frontend redeployment

1. Run `npm run build` in `frontend`.
2. Upload the contents inside `frontend/dist` to the S3 bucket root.
3. Do not upload the `dist` folder itself.
4. Invalidate CloudFront with `/*`.
5. Test https://d2x0gmu4z9nknt.cloudfront.net.

## Testing flow

1. Open https://d2x0gmu4z9nknt.cloudfront.net.
2. Browse marketplace items.
3. Try adding to cart while logged out; the app should prompt login/register.
4. Login or register through Cognito Hosted UI.
5. Confirm the app redirects back to CloudFront.
6. Confirm navigation shows the logged-in user.
7. Add items to cart and test the cart page.
8. Test backend endpoints listed above.

## Notes

- Use the current frontend URL only: `https://d2x0gmu4z9nknt.cloudfront.net`.
- Avoid the old CloudFront distribution URL `https://d84l1y8p4kdic.cloudfront.net`.
- Avoid using direct S3 URLs for normal testing.
- If authentication behaves strangely after deployments, clear browser storage or test in a private/incognito window.
