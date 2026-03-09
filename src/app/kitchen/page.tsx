import { getStaffSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import KitchenDisplay from '@/components/kitchen/KitchenDisplay';

export default async function KitchenPage() {
  const session = await getStaffSession();
  if (!session) redirect('/login');

  return <KitchenDisplay restaurantId={session.restaurant_id} />;
}
