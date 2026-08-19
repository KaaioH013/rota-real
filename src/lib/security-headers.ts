export type SecurityHeader = { key: string; value: string };

function supabaseConnectSources(supabaseUrl: string | undefined): string {
  const raw = supabaseUrl?.trim();
  if (!raw) {
    return "";
  }

  try {
    const origin = new URL(raw).origin;
    const wsOrigin = origin
      .replace(/^https:/, "wss:")
      .replace(/^http:/, "ws:");
    return `${origin} ${wsOrigin}`;
  } catch {
    return "";
  }
}

export function contentSecurityPolicy(options: {
  supabaseUrl?: string;
  allowUnsafeEval?: boolean;
}): string {
  const connectExtra = supabaseConnectSources(options.supabaseUrl);
  // Next.js 16 ainda injeta scripts/estilos inline com CSP estático no next.config.
  const scriptSrc = options.allowUnsafeEval
    ? "'self' 'unsafe-inline' 'unsafe-eval'"
    : "'self' 'unsafe-inline'";

  return [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    `connect-src 'self'${connectExtra ? ` ${connectExtra}` : ""}`,
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ].join("; ");
}

export function buildSecurityHeaders(options: {
  productionHttps: boolean;
  supabaseUrl?: string;
  allowUnsafeEval?: boolean;
}): SecurityHeader[] {
  const headers: SecurityHeader[] = [
    {
      key: "Content-Security-Policy",
      value: contentSecurityPolicy({
        supabaseUrl: options.supabaseUrl,
        allowUnsafeEval: options.allowUnsafeEval,
      }),
    },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    {
      key: "Referrer-Policy",
      value: "strict-origin-when-cross-origin",
    },
    {
      key: "Permissions-Policy",
      value:
        "camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=(), accelerometer=(), gyroscope=(), magnetometer=(), browsing-topics=(), interest-cohort=()",
    },
  ];

  if (options.productionHttps) {
    headers.push({
      key: "Strict-Transport-Security",
      value: "max-age=31536000",
    });
  }

  return headers;
}
