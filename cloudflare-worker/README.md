# Cloudflare Worker Inquiry API

This worker receives the contact form submission from `contact.html` and sends the inquiry to `admin@hzhesheng.com.cn`.

## Files

- `wrangler.jsonc`: Worker config, email binding, allowed origins, and email addresses.
- `src/index.js`: `POST /api/inquiry` API with validation, CORS, and email sending.

## Setup

1. Install Wrangler locally.

```bash
npm install -D wrangler
```

2. Log in to Cloudflare.

```bash
npx wrangler login
```

3. Update `wrangler.jsonc`.

- `ALLOWED_ORIGINS` is set to:
  - `http://127.0.0.1:8001`
  - `http://localhost:8001`
  - `https://plastic-dingsheng.com`
  - `https://www.plastic-dingsheng.com`
- `INQUIRY_TO_EMAIL` is set to `admin@hzhesheng.com.cn`.
- `INQUIRY_FROM_EMAIL` is set to `noreply@hzhesheng.com.cn`.
- Make sure `noreply@hzhesheng.com.cn` is configured as a sender address in Cloudflare Email Service before deploy.

4. Deploy the worker.

```bash
npx wrangler deploy
```

After deploy, Cloudflare will return a `workers.dev` URL such as:

```text
https://dingsheng-inquiry.your-subdomain.workers.dev
```

5. Point the website form to the worker.

Edit [`shared/site-config.js`](../shared/site-config.js) and replace:

```js
inquiryEndpoint: "/api/inquiry"
```

with:

```js
inquiryEndpoint: "https://dingsheng-inquiry.your-subdomain.workers.dev/api/inquiry"
```

## Local checks

- Health endpoint: `GET /health`
- Inquiry endpoint: `POST /api/inquiry`

## Request body

The front-end sends JSON with:

- `company`
- `country_region`
- `contact_name`
- `role`
- `email`
- `phone_whatsapp`
- `material`
- `annual_volume`
- `product_reference`
- `product_label`
- `product_note`
- `project_description`
- `language`
- `source_page`
- `submitted_at`

## Notes

- `company`, `contact_name`, `email`, and `project_description` are required.
- CORS is limited to the origins in `ALLOWED_ORIGINS`.
- If you later move the whole site behind Cloudflare, you can switch from the `workers.dev` URL to a custom domain or route.
