import { getStaffSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import TableGrid from '@/components/pos/TableGrid';

export default async function POSPage() {
  const session = await getStaffSession();
  if (!session) redirect('/login');

  return <TableGrid restaurantId={session.restaurant_id} />;
}
