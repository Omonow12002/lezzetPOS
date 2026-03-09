import { getStaffSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import PaymentView from '@/components/pos/PaymentView';

export default async function PaymentPage({ params }: { params: { orderId: string } }) {
  const session = await getStaffSession();
  if (!session) redirect('/login');

  return <PaymentView orderId={params.orderId} />;
}
