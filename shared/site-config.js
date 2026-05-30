window.DS_SITE_CONFIG = Object.assign(
  {
    // Replace this with your deployed Cloudflare Worker endpoint when ready.
    // Example: "https://dingsheng-inquiry.your-subdomain.workers.dev/api/inquiry"
    inquiryEndpoint: "/api/inquiry"
  },
  window.DS_SITE_CONFIG || {}
);
