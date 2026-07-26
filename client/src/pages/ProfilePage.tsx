import { Link } from 'react-router-dom';
import { Button } from '@/components/Button';
import { PageHeader } from '@/components/PageHeader';
import { ProfileCard } from '@/components/ProfileCard';
import { useAuth } from '@/features/auth/use-auth';

export function ProfilePage() {
  const auth = useAuth();

  if (!auth.user) {
    return null;
  }

  return (
    <section className="space-y-6">
      <PageHeader
        title="Profile"
        description="Review your account information and keep your display name current."
        actions={
          <Link to="/profile/edit">
            <Button>Edit profile</Button>
          </Link>
        }
      />
      <ProfileCard user={auth.user} />
    </section>
  );
}
