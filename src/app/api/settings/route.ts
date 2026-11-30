import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth/guard';
import { getSiteSettings, updateSiteSettings } from '@/lib/db';
import { handleApiError } from '@/lib/api-utils';

const settingsPatchSchema = z.object({
  brandName: z.string().min(1).optional(),
  tagline: z.string().optional(),
  bio: z.string().optional(),
  heroTitle: z.string().min(1).optional(),
  heroSubtitle: z.string().optional(),
  heroImageUrl: z.string().optional(),
  logoUrl: z.string().optional(),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{3,6}$/).optional(),
  promoBannerActive: z.boolean().optional(),
  promoBannerText: z.string().optional(),
  instagramUrl: z.string().optional(),
  youtubeUrl: z.string().optional(),
  spotifyUrl: z.string().optional(),
  whatsappNumber: z.string().optional(),
  contactEmail: z.string().optional(),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
});

export async function GET() {
  try {
    const settings = await getSiteSettings();
    return NextResponse.json({ settings });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: Request) {
  try {
    await requireAdmin();
    const parsed = settingsPatchSchema.parse(await req.json());
    const settings = await updateSiteSettings(parsed);
    return NextResponse.json({ settings });
  } catch (err) {
    return handleApiError(err);
  }
}
