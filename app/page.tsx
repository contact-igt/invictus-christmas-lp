import { redirect } from 'next/navigation';
import { route } from '@/lib/campaign.mjs';

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolved = await searchParams;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(resolved)) {
    if (typeof value === 'string') params.set(key, value);
    else if (Array.isArray(value)) value.forEach(item => params.append(key, item));
  }
  const qs = params.toString();
  redirect(qs ? `${route}?${qs}` : route);
}
