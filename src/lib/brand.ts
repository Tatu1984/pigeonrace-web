// White-label brand config. Override per deployment via NEXT_PUBLIC_BRAND_* env.
export const brand = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME ?? "PigeonRace",
  shortName: process.env.NEXT_PUBLIC_BRAND_SHORT_NAME ?? "PigeonRace",
  domain: process.env.NEXT_PUBLIC_BRAND_DOMAIN ?? "pigeonrace.infinititechpartners.com",
  supportEmail: process.env.NEXT_PUBLIC_BRAND_SUPPORT_EMAIL ?? "support@infinititechpartners.com",
  fromEmail: process.env.NEXT_PUBLIC_BRAND_FROM_EMAIL ?? "noreply@infinititechpartners.com",
  legalEntity: process.env.NEXT_PUBLIC_BRAND_LEGAL_ENTITY ?? "Infinititech Partners",
  primaryColor: process.env.NEXT_PUBLIC_BRAND_PRIMARY_COLOR ?? "#0f172a",
};
