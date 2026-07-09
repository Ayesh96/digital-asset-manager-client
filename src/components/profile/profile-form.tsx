import { UserUploadsCard } from './user-uploads-card';
import { ProfileUpdateCard } from './profile-update-card';
import { ProfileInfoCard } from './profile-info-card';
import { ChangePasswordCard } from './change-password-card';
import { GdprSettingsCard } from './gdpr-settings-card';


export function ProfileForm() {
  return (
    <div className="flex flex-col space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-120">
        <div className="md:col-span-1 h-full">
          <ProfileUpdateCard />
        </div>
        <div className="md:col-span-1 h-full">
          <ProfileInfoCard />
        </div>
        <div className="md:col-span-1 h-full">
          <ChangePasswordCard />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        <div className="md:col-span-1">
          <GdprSettingsCard />
        </div>
        <div className="md:col-span-1">
          <UserUploadsCard />
        </div>
      </div>
    </div>
  );
}