import { StoryPageClient } from '@/components/StoryPageClient';
import { getSettings } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function StoryPage() {
  const business = await getSettings();
  return <StoryPageClient business={business} />;
}
