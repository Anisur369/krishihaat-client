import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";

const client = new MongoClient(process.env.BETTER_AUTH_DB_URL);
const db = client.db("krishihaatDB");

const resetLinkStore = (globalThis.__krishihaatResetLinks ??= new Map());

export function isEmailDeliveryConfigured() {
  return Boolean(process.env.RESEND_API_KEY);
}

function rememberDevResetLink(email, url) {
  const key = String(email || "").trim().toLowerCase();
  if (!key) return;
  const now = Date.now();
  for (const [storedKey, entry] of resetLinkStore) {
    if (now - entry.createdAt > 15 * 60 * 1000) resetLinkStore.delete(storedKey);
  }
  resetLinkStore.set(key, { url, createdAt: now });
}

export function takeDevResetLink(email) {
  const key = String(email || "").trim().toLowerCase();
  const entry = resetLinkStore.get(key);
  if (!entry) return null;
  resetLinkStore.delete(key);
  return Date.now() - entry.createdAt > 15 * 60 * 1000 ? null : entry.url;
}

function escapeHtml(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char]
  );
}

function buildResetEmail({ name, url }) {
  const safeName = escapeHtml(name || "there");
  const safeUrl = escapeHtml(url);
  const text = [
    `Hello ${name || "there"},`,
    "",
    "We received a request to reset your KrishiHaat password.",
    "Open the link below to choose a new password:",
    "",
    url,
    "",
    "This link expires in 1 hour and can only be used once.",
    "If you did not request a password reset, you can safely ignore this email.",
    "",
    "— The KrishiHaat Team",
  ].join("\n");

  const html = `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#f8fafc;font-family:Segoe UI,Arial,sans-serif;color:#0f172a;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;">
      <tr>
        <td style="padding:28px 28px 8px;">
          <div style="font-size:20px;font-weight:800;color:#047857;">KrishiHaat</div>
        </td>
      </tr>
      <tr>
        <td style="padding:8px 28px 0;">
          <h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;">Reset your password</h1>
          <p style="margin:0 0 12px;font-size:15px;line-height:1.6;color:#334155;">Hello ${safeName},</p>
          <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#334155;">
            We received a request to reset your KrishiHaat password. Click the button below to choose a new password.
          </p>
          <p style="margin:0 0 24px;">
            <a href="${safeUrl}" style="display:inline-block;padding:12px 22px;border-radius:10px;background:#047857;color:#ffffff;font-weight:700;font-size:15px;text-decoration:none;">Reset Password</a>
          </p>
          <p style="margin:0 0 8px;font-size:13px;line-height:1.6;color:#475569;">
            Or copy and paste this link into your browser:
          </p>
          <p style="margin:0 0 20px;font-size:13px;line-height:1.6;word-break:break-all;">
            <a href="${safeUrl}" style="color:#047857;">${safeUrl}</a>
          </p>
          <p style="margin:0 0 24px;font-size:13px;line-height:1.6;color:#64748b;">
            This link expires in 1 hour and can only be used once. If you did not request a password reset, you can safely ignore this email.
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { subject: "Reset your KrishiHaat password", text, html };
}

async function sendResetPasswordEmail({ user, url }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn(
      `[KrishiHaat] RESEND_API_KEY is not configured. Password reset link for ${user.email}: ${url}`
    );
    rememberDevResetLink(user.email, url);
    return;
  }

  const email = buildResetEmail({ name: user.name, url });
  const from = process.env.EMAIL_FROM || "KrishiHaat <onboarding@resend.dev>";
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [user.email],
      subject: email.subject,
      html: email.html,
      text: email.text,
    }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    console.error(
      `[KrishiHaat] Failed to send password reset email (${res.status}):`,
      data?.message || res.statusText
    );
    throw new Error(
      "Could not send the password reset email right now. Please try again later."
    );
  }
}

function toOrigin(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  try {
    return new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`).origin;
  } catch {
    return "";
  }
}

const isLocalOrigin = (origin) =>
  /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin || "");

const envAuthOrigin = toOrigin(process.env.BETTER_AUTH_URL);
const vercelProductionOrigin = toOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL);
const vercelDeploymentOrigin = toOrigin(process.env.VERCEL_URL);
const isVercel = Boolean(process.env.VERCEL);

// Vercel does not ship local .env files. If BETTER_AUTH_URL was copied from
// local dev (http://localhost:3000) or is missing, derive the public origin
// from Vercel's system environment so production/preview deployments work.
const deployedVercelOrigin =
  process.env.VERCEL_ENV === "preview"
    ? vercelDeploymentOrigin || vercelProductionOrigin
    : vercelProductionOrigin || vercelDeploymentOrigin;

const baseURL =
  envAuthOrigin && !(isVercel && isLocalOrigin(envAuthOrigin))
    ? envAuthOrigin
    : deployedVercelOrigin || envAuthOrigin || "http://localhost:3000";

// Extra frontend origins (comma-separated) allowed to call Better Auth, e.g.
// preview/deployed client URLs alongside BETTER_AUTH_URL. In local development
// always allow localhost/127.0.0.1 so the app works even if BETTER_AUTH_URL is
// configured for a deployed host.
const extraTrustedOrigins = (process.env.BETTER_AUTH_TRUSTED_ORIGINS || "")
  .split(",")
  .map(toOrigin)
  .filter(Boolean);
const devTrustedOrigins =
  process.env.NODE_ENV === "production"
    ? []
    : ["http://localhost:3000", "http://127.0.0.1:3000"];
const trustedOrigins = [
  ...new Set(
    [
      baseURL,
      isVercel && isLocalOrigin(envAuthOrigin) ? "" : envAuthOrigin,
      vercelProductionOrigin,
      vercelDeploymentOrigin,
      ...extraTrustedOrigins,
      ...devTrustedOrigins,
    ].filter(Boolean)
  ),
];

export const auth = betterAuth({
  baseURL,
  trustedOrigins,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    resetPasswordTokenExpiresIn: 60 * 60,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      await sendResetPasswordEmail({ user, url });
    },
    onPasswordReset: async ({ user }) => {
      console.log(`[KrishiHaat] Password reset completed for ${user.email}`);
    },
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "user",
        input: true,
      },
      phone: {
        type: "string",
        required: false,
        input: true,
      },
      district: {
        type: "string",
        required: false,
        input: true,
      },
      address: {
        type: "string",
        required: false,
        input: true,
      },
      farmName: {
        type: "string",
        required: false,
        input: true,
      },
      isVerified: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const role = user.role === "operator" ? "operator" : "user";
          return {
            data: {
              ...user,
              role,
              isVerified: false,
            },
          };
        },
      },
      update: {
        before: async (user) => {
          const data = { ...user };
          delete data.role;
          delete data.isVerified;
          return { data };
        },
      },
    },
  },
  socialProviders: {
    google: {
      clientId: process.env.BETTER_AUTH_GOOGLE_CLIENT_ID,
      clientSecret: process.env.BETTER_AUTH_GOOGLE_CLIENT_SECRET,
    },
    github: {
      clientId: process.env.BETTER_AUTH_GITHUB_CLIENT_ID,
      clientSecret: process.env.BETTER_AUTH_GITHUB_CLIENT_SECRET,
    },
  },
  database: mongodbAdapter(db, {
    client,
  }),
  plugins: [jwt()],
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 7 * 24 * 60 * 60,
      strategy: "jwt",
    },
  },
});
