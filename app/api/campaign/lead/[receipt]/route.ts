import { NextResponse } from 'next/server';
import { receipt as findReceipt } from '@/lib/lead-store.mjs';

export const runtime = 'nodejs';
const headers = {'Cache-Control':'no-store'};

export async function GET(_request: Request, {params}: {params: Promise<{receipt:string}>}) {
  const {receipt} = await params;
  try {
    const result = /^[0-9a-f-]{36}$/i.test(receipt) ? findReceipt(receipt) : null;
    return result ? NextResponse.json(result,{headers}) : NextResponse.json({}, {status:404,headers});
  } catch {
    return NextResponse.json({}, {status:503,headers});
  }
}
