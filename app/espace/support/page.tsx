import { redirect } from 'next/navigation';
import { session } from '@/lib/session';
import FormulaireSupport from '@/components/support/FormulaireSupport';

export const dynamic = 'force-dynamic';

export default async function Support() {
  const { user } = await session();
  if (!user) redirect('/connexion');
  return <FormulaireSupport />;
}
