import { redirect } from 'next/navigation';
import { route } from '@/lib/campaign.mjs';

export default function Home() { redirect(route); }
