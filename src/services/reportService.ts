import type { ReportData } from '@/models/report';

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

export async function fetchReport(id: string): Promise<ReportData> {
  const res = await fetch(`${BASE_URL}/api/reports/${id}`);
  if (res.status === 404) throw new Error('Report not found or expired (24h TTL)');
  if (!res.ok) throw new Error(`Server error: ${res.status}`);
  return res.json() as Promise<ReportData>;
}
