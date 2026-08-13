import { FamilyProfilePage } from '@/components/medivault-family-profile'

export const metadata = {
  title: 'Family Profile | MediVault',
  description: 'View individual family member health details.',
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <FamilyProfilePage memberId={id} />
}
