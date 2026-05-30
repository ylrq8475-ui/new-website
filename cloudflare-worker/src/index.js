const JSON_HEADERS = {
  "content-type": "application/json; charset=UTF-8"
};

const REQUIRED_FIELDS = ["company", "contact_name", "email", "project_description"];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");

    if (request.method === "OPTIONS") {
      return handleOptions(origin, env);
    }

    if (url.pathname === "/" || url.pathname === "/health") {
      return json(
        {
          ok: true,
          service: "dingsheng-inquiry",
          now: new Date().toISOString()
        },
        200,
        corsHeaders(origin, env)
      );
    }

    if (url.pathname !== "/api/inquiry") {
      return json(
        { ok: false, error: "Not found." },
        404,
        corsHeaders(origin, env)
      );
    }

    if (request.method !== "POST") {
      return json(
        { ok: false, error: "Method not allowed." },
        405,
        {
          ...corsHeaders(origin, env),
          Allow: "POST, OPTIONS"
        }
      );
    }

    if (!isAllowedOrigin(origin, env)) {
      return json(
        { ok: false, error: "Origin not allowed." },
        403,
        corsHeaders(origin, env)
      );
    }

    let payload;

    try {
      payload = await request.json();
    } catch {
      return json(
        { ok: false, error: "Invalid JSON body." },
        400,
        corsHeaders(origin, env)
      );
    }

    const inquiry = normalizePayload(payload);
    const errors = validatePayload(inquiry);

    if (Object.keys(errors).length > 0) {
      return json(
        {
          ok: false,
          error: "Validation failed.",
          fields: errors
        },
        422,
        corsHeaders(origin, env)
      );
    }

    try {
      await env.INQUIRY_EMAIL.send({
        from: env.INQUIRY_FROM_EMAIL,
        to: env.INQUIRY_TO_EMAIL,
        replyTo: inquiry.email,
        subject: buildSubject(inquiry, env),
        text: buildTextBody(inquiry),
        html: buildHtmlBody(inquiry)
      });
    } catch (error) {
      return json(
        {
          ok: false,
          error: "Unable to send inquiry email.",
          detail: error instanceof Error ? error.message : "Unknown error."
        },
        500,
        corsHeaders(origin, env)
      );
    }

    return json(
      {
        ok: true,
        message: "Inquiry accepted."
      },
      200,
      corsHeaders(origin, env)
    );
  }
};

function handleOptions(origin, env) {
  if (!isAllowedOrigin(origin, env)) {
    return new Response(null, { status: 403 });
  }

  return new Response(null, {
    status: 204,
    headers: {
      ...corsHeaders(origin, env),
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400"
    }
  });
}

function corsHeaders(origin, env) {
  const headers = {};

  if (origin && isAllowedOrigin(origin, env)) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers.Vary = "Origin";
  }

  return headers;
}

function parseAllowedOrigins(env) {
  return String(env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function isAllowedOrigin(origin, env) {
  if (!origin) {
    return true;
  }

  const allowed = parseAllowedOrigins(env);
  return allowed.includes(origin);
}

function normalizePayload(payload) {
  const data = payload && typeof payload === "object" ? payload : {};

  return {
    company: clean(data.company, 160),
    country_region: clean(data.country_region, 80),
    contact_name: clean(data.contact_name, 120),
    role: clean(data.role, 120),
    email: clean(data.email, 160),
    phone_whatsapp: clean(data.phone_whatsapp, 80),
    material: clean(data.material, 80),
    annual_volume: clean(data.annual_volume, 80),
    product_reference: clean(data.product_reference, 80),
    product_label: clean(data.product_label, 160),
    product_note: clean(data.product_note, 280),
    project_description: clean(data.project_description, 4000),
    language: clean(data.language, 10),
    source_page: clean(data.source_page, 280),
    submitted_at: clean(data.submitted_at, 60)
  };
}

function clean(value, maxLength) {
  return String(value || "")
    .replace(/\r\n/g, "\n")
    .replace(/\u0000/g, "")
    .trim()
    .slice(0, maxLength);
}

function validatePayload(inquiry) {
  const errors = {};

  for (const key of REQUIRED_FIELDS) {
    if (!inquiry[key]) {
      errors[key] = `${key} is required.`;
    }
  }

  if (inquiry.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inquiry.email)) {
    errors.email = "A valid email address is required.";
  }

  return errors;
}

function buildSubject(inquiry, env) {
  const prefix = clean(env.INQUIRY_SUBJECT_PREFIX || "[Website Inquiry]", 60);
  const company = inquiry.company || "Unknown company";
  const contact = inquiry.contact_name || "Unknown contact";
  return `${prefix} ${company} / ${contact}`;
}

function buildTextBody(inquiry) {
  return [
    "New website inquiry",
    "",
    `Company: ${inquiry.company}`,
    `Contact: ${inquiry.contact_name}`,
    `Role: ${inquiry.role || "-"}`,
    `Email: ${inquiry.email}`,
    `Phone / WhatsApp: ${inquiry.phone_whatsapp || "-"}`,
    `Country / Region: ${inquiry.country_region || "-"}`,
    `Material: ${inquiry.material || "-"}`,
    `Annual Volume: ${inquiry.annual_volume || "-"}`,
    `Product Reference: ${inquiry.product_reference || "-"}`,
    `Product Label: ${inquiry.product_label || "-"}`,
    `Product Note: ${inquiry.product_note || "-"}`,
    `Language: ${inquiry.language || "-"}`,
    `Source Page: ${inquiry.source_page || "-"}`,
    `Submitted At: ${inquiry.submitted_at || new Date().toISOString()}`,
    "",
    "Project Description:",
    inquiry.project_description
  ].join("\n");
}

function buildHtmlBody(inquiry) {
  const rows = [
    ["Company", inquiry.company],
    ["Contact", inquiry.contact_name],
    ["Role", inquiry.role || "-"],
    ["Email", inquiry.email],
    ["Phone / WhatsApp", inquiry.phone_whatsapp || "-"],
    ["Country / Region", inquiry.country_region || "-"],
    ["Material", inquiry.material || "-"],
    ["Annual Volume", inquiry.annual_volume || "-"],
    ["Product Reference", inquiry.product_reference || "-"],
    ["Product Label", inquiry.product_label || "-"],
    ["Product Note", inquiry.product_note || "-"],
    ["Language", inquiry.language || "-"],
    ["Source Page", inquiry.source_page || "-"],
    ["Submitted At", inquiry.submitted_at || new Date().toISOString()]
  ];

  const rowHtml = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:10px 12px;border:1px solid #ddd;background:#fafafa;font-weight:700">${escapeHtml(label)}</td><td style="padding:10px 12px;border:1px solid #ddd">${escapeHtml(value)}</td></tr>`
    )
    .join("");

  return `<!doctype html>
<html>
  <body style="font-family:Arial,sans-serif;color:#111;line-height:1.6">
    <h2 style="margin:0 0 16px">New website inquiry</h2>
    <table style="border-collapse:collapse;width:100%;max-width:760px">${rowHtml}</table>
    <h3 style="margin:24px 0 8px">Project Description</h3>
    <div style="padding:16px;border:1px solid #ddd;white-space:pre-wrap">${escapeHtml(inquiry.project_description)}</div>
  </body>
</html>`;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function json(payload, status, headers = {}) {
  return new Response(JSON.stringify(payload, null, 2), {
    status,
    headers: {
      ...JSON_HEADERS,
      ...headers
    }
  });
}
