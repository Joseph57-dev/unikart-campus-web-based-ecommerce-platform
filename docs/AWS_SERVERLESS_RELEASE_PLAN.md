# Unikart AWS Serverless Release Plan

## Current project position

The project currently uses:

- **Frontend:** React + Vite in `frontend/`
- **Backend:** Node.js + Express in `backend/`
- **Authentication:** API-issued JWT tokens
- **Database path:** PostgreSQL/RDS-style access with mock fallback data
- **Existing AWS pieces:** S3/SNS/SES config references are already present

The new release direction is to move toward:

- **Static frontend:** S3 + CloudFront
- **Authentication:** Amazon Cognito with university-only signups
- **Backend APIs:** API Gateway + Lambda
- **Primary listing database:** DynamoDB
- **Product media:** S3
- **Notifications:** SNS, later push/SMS/email
- **Optional engagement:** IVS for live product condition checks
- **Offline support:** PWA service worker and cache strategy

## Customization values required before production release

Please decide these before final deployment:

| Area | Required value | Example |
| --- | --- | --- |
| University email domain | Official email suffix allowed to register | `uni.ac.ug` |
| University name | Public name shown in copy/config/docs | `Example University` |
| AWS region | Region for most resources | `eu-north-1` or `af-south-1` |
| Frontend domain | App domain or CloudFront-only URL | `shop.example.ac.ug` |
| API domain | Optional custom API domain | `api.shop.example.ac.ug` |
| Campus locations | Hostels, halls, libraries, gates, pickup points | `Africa Hall`, `Main Library` |
| Product categories | Student-specific launch categories | `Textbooks`, `Electronics`, `Lab coats` |
| Sender email | Verified SES email/domain | `no-reply@example.ac.ug` |
| Notification policy | SMS, email, push, or in-app first | `email + in-app first` |

## Source-code customization points

### 1. University email domain

Backend registration now reads allowed domains from:

```env
ALLOWED_EMAIL_DOMAINS=uni.ac.ug
```

Frontend signup placeholder reads:

```env
VITE_UNIVERSITY_EMAIL_DOMAIN=uni.ac.ug
```

For multiple accepted domains:

```env
ALLOWED_EMAIL_DOMAINS=students.uni.ac.ug,staff.uni.ac.ug
```

### 2. API endpoint for S3/CloudFront frontend

When API Gateway is ready, set this in the frontend build environment:

```env
VITE_API_URL=https://YOUR_API_ID.execute-api.YOUR_REGION.amazonaws.com/prod/api
```

### 3. Cognito migration

The current frontend uses API JWT login. For the Cognito release, replace or adapt `frontend/src/services/authService.js` to use Cognito hosted UI or Amplify Auth, then send Cognito access tokens to API Gateway/Lambda. API Gateway should use a Cognito User Pool authorizer.

### 4. Database migration

Current backend controllers use PostgreSQL-style queries. For DynamoDB, introduce Lambda handlers with DynamoDB access for:

- Users/profile metadata
- Product listings
- Orders
- Wishlist/interests
- Notifications subscriptions

Recommended DynamoDB tables for the first Lambda release:

| Table | Partition key | Sort key | Purpose |
| --- | --- | --- | --- |
| `UnikartProducts` | `productId` | none | Product listing details |
| `UnikartProductsByCampus` | `campusLocation` | `createdAtProductId` | Fast location-based browsing |
| `UnikartOrders` | `orderId` | none | Orders |
| `UnikartUserProfiles` | `userId` | none | Cognito-linked profile data |
| `UnikartWatchlist` | `userId` | `watchKey` | Alerts for wanted items |

## AWS Management Console sequence

### Phase 1: Foundation

1. **Choose AWS region**
   - Use one region consistently unless a service is unavailable.
   - Recommended from current config: `eu-north-1`.

2. **Create S3 bucket for frontend**
   - Go to S3 > Create bucket.
   - Suggested name: `unikart-frontend-YOUR_UNIVERSITY`.
   - Disable public access only if using direct static hosting.
   - Preferred production setup: keep bucket private and serve through CloudFront Origin Access Control.

3. **Build and upload frontend**
   - Build `frontend` with `npm run build`.
   - Upload the generated `dist/` contents to the frontend S3 bucket.

4. **Create CloudFront distribution**
   - Origin: frontend S3 bucket.
   - Configure default root object: `index.html`.
   - Add error responses so 403/404 return `/index.html` for React routing.
   - Attach ACM certificate if using a custom domain.

5. **Create Cognito User Pool**
   - Go to Cognito > User pools > Create.
   - Use email as the sign-in identifier.
   - Require email verification.
   - Add a Pre Sign-up Lambda trigger later to reject non-university domains.
   - Configure app client for SPA usage.
   - If using hosted UI, configure callback/logout URLs to your CloudFront/custom domain.

6. **Create DynamoDB tables**
   - Start with `UnikartProducts`, `UnikartOrders`, and `UnikartUserProfiles`.
   - Use on-demand capacity for early launch cost control.
   - Add GSIs only after query patterns are confirmed.

7. **Create S3 bucket for product images**
   - Suggested name: `unikart-product-images-YOUR_UNIVERSITY`.
   - Keep private.
   - Use presigned uploads from Lambda or backend API.
   - Serve public product images through CloudFront when ready.

8. **Create Lambda functions**
   - Start with separate functions or grouped handlers for:
     - `listProducts`
     - `getProduct`
     - `createProduct`
     - `createOrder`
     - `getOrders`
     - `createUploadUrl`
   - Grant each Lambda only the DynamoDB/S3 permissions it needs.

9. **Create API Gateway HTTP API**
   - Add routes matching current frontend expectations, for example:
     - `GET /api/products`
     - `GET /api/products/{id}`
     - `POST /api/products`
     - `POST /api/orders`
     - `GET /api/orders`
   - Add Cognito authorizer to protected routes.
   - Enable CORS for your CloudFront/custom frontend domain.

10. **Connect frontend to API Gateway**
    - Set `VITE_API_URL` to the deployed API Gateway base URL.
    - Rebuild and upload frontend again.
    - Invalidate CloudFront cache.

### Phase 2: Performance and engagement

11. **Add SNS notifications**
    - Create SNS topic for item alerts.
    - For SMS, request any required AWS spend limit or origination setup.
    - Prefer in-app/email alerts first to reduce early costs.

12. **Add SES sender identity**
    - Verify university sender email/domain.
    - Move out of SES sandbox before sending to unverified student emails.

13. **Add PWA offline support**
    - Add manifest and service worker.
    - Cache app shell and selected product/listing responses.
    - Avoid caching private account/order data unless carefully scoped.

14. **Add Amazon IVS later**
    - Create IVS channel(s).
    - Use short live sessions for item condition checks.
    - Add moderation and seller permissions before public rollout.

## Release checklist

- [ ] Confirm university email domain.
- [ ] Confirm campus locations and pickup points.
- [ ] Confirm AWS region.
- [ ] Confirm whether Cognito hosted UI or custom login UI will be used.
- [ ] Create S3 frontend bucket.
- [ ] Create CloudFront distribution.
- [ ] Create Cognito User Pool and app client.
- [ ] Create DynamoDB tables.
- [ ] Create product image S3 bucket.
- [ ] Deploy first Lambda APIs.
- [ ] Connect API Gateway routes.
- [ ] Set frontend `VITE_API_URL`.
- [ ] Test signup, login, product listing, product creation, and checkout.
- [ ] Configure monitoring with CloudWatch logs and alarms.
- [ ] Add SNS/SES notifications after stable core release.
- [ ] Add PWA and IVS after the core marketplace is live.

## Recommended rollout order

1. Release frontend on S3 + CloudFront.
2. Add Cognito login/signup with university email restriction.
3. Move products to Lambda + DynamoDB.
4. Move orders to Lambda + DynamoDB.
5. Add image upload via S3 presigned URLs.
6. Add notifications.
7. Add PWA offline browsing.
8. Add IVS live checks.
