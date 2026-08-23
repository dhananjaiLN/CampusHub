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
    <section className="mx-auto max-w-3xl space-y-6 animate-fadeIn">
      <PageHeader
        title="Student Profile"
        description="Review your CampusHub account identity and update your details."
        actions={
          <Link to="/profile/edit">
            <Button variant="primary">Edit Profile</Button>
          </Link>
        }
      />
      <ProfileCard user={auth.user} />
    </section>
  );
}
