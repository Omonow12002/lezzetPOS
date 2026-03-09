import { getStaffSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import TableOrderView from '@/components/pos/TableOrderView';

export default async function TablePage({ params }: { params: { id: string } }) {
  const session = await getStaffSession();
  if (!session) redirect('/login');

  return (
    <TableOrderView
      tableId={params.id}
      restaurantId={session.restaurant_id}
      staffId={session.staff_id}
    />
  );
}
