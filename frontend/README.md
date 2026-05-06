# Unikart Frontend

React + Vite + TypeScript frontend for the Unikart campus marketplace.

## Live application

```text
https://d2x0gmu4z9nknt.cloudfront.net
```

## Stack

- React 18
- Vite
- TypeScript
- React Router with `HashRouter`
- Axios
- `react-oidc-context`
- Amazon Cognito Hosted UI

## Important files

```text
src/main.tsx             App entry point and AuthProvider setup
src/App.tsx              Routes, cart state, user display, auth checks
src/auth/oidcConfig.ts   Cognito OIDC settings
src/api/client.ts        API client and token attachment
src/pages/AuthPage.tsx   Login/register UI
src/pages/MarketplacePage.tsx
src/pages/CartPage.tsx
src/pages/SellItemPage.tsx
src/components/Navigation.tsx
src/App.css              Main responsive styles
```

## Cognito/OIDC settings

```text
Client ID: 4g28rbg9v44rq8edq8bhac1417
Authority: https://cognito-idp.eu-north-1.amazonaws.com/eu-north-1_EqaJ4dK38
Hosted UI domain: https://eu-north-1eqaj4dk38.auth.eu-north-1.amazoncognito.com
Redirect URI: https://d2x0gmu4z9nknt.cloudfront.net
Post logout redirect URI: https://d2x0gmu4z9nknt.cloudfront.net
Scopes: email openid phone
Response type: code
```

Direct Cognito login test:

```text
https://eu-north-1eqaj4dk38.auth.eu-north-1.amazoncognito.com/oauth2/authorize?client_id=4g28rbg9v44rq8edq8bhac1417&response_type=code&scope=email+openid+phone&redirect_uri=https%3A%2F%2Fd2x0gmu4z9nknt.cloudfront.net
```

## API integration

The frontend calls:

```text
https://mypg9zg1zi.execute-api.eu-north-1.amazonaws.com
```

Authenticated requests attach:

```text
Authorization: Bearer <cognito_id_token>
```

## Routes

Because the app uses `HashRouter`, deployed routes look like:

```text
https://d2x0gmu4z9nknt.cloudfront.net/#/
https://d2x0gmu4z9nknt.cloudfront.net/#/login
https://d2x0gmu4z9nknt.cloudfront.net/#/register
https://d2x0gmu4z9nknt.cloudfront.net/#/cart
https://d2x0gmu4z9nknt.cloudfront.net/#/sell
```

## Local development

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
```

Output:

```text
dist/
```

## S3/CloudFront redeploy

1. Build with `npm run build`.
2. Upload the contents inside `dist` to the S3 bucket root.
3. Confirm S3 root contains `index.html` and `assets/`.
4. Invalidate CloudFront with `/*`.
5. Test https://d2x0gmu4z9nknt.cloudfront.net.

## Current behavior

- Login/register redirects through Cognito Hosted UI.
- Navigation displays the signed-in user.
- Add-to-cart requires login/register.
- Marketplace falls back to local sample items if the API returns no items.
- Mobile layout is optimized for smartphone screens.
