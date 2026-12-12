import { StorefrontApp } from '@/components/StorefrontApp';
import { getSettings, listMenuItems, listReviews } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [business, menu, reviews] = await Promise.all([
    getSettings(),
    listMenuItems(),
    listReviews(true),
  ]);
  const categories = Array.from(new Set(menu.map((item) => item.category))).filter(Boolean);

  return (
    <StorefrontApp
      initialBusiness={business}
      initialMenu={menu}
      initialCategories={categories}
      initialReviews={reviews}
    />
  );
}
