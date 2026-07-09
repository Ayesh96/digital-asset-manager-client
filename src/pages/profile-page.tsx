import { ProfileForm } from '../components/profile/profile-form';
import { Layout } from '../components/layout/layout';
import { PageHeader } from '../components/common/page-header';

export default function ProfilePage() {
  return (
    <Layout maxWidth='full'>
      <PageHeader
        title="Profile Settings"
        description="Manage your account preferences and information."
      />
      <ProfileForm />
    </Layout>
  );
}