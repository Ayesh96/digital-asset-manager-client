import { useAuth } from '../../hooks/use-auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Label } from '../ui/label';

export function UserInfoCard() {
  const { user } = useAuth();

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>User Information</CardTitle>
        <CardDescription>View your personal details.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid grid-cols-2 items-center gap-4">
          <Label htmlFor="name">Name</Label>
          <p id="name" className="text-sm text-gray-700">{user?.name || 'N/A'}</p>
        </div>
        <div className="grid grid-cols-2 items-center gap-4">
          <Label htmlFor="username">Username</Label>
          <p id="username" className="text-sm text-gray-700">{user?.username || 'N/A'}</p>
        </div>
        <div className="grid grid-cols-2 items-center gap-4">
          <Label htmlFor="email">Email</Label>
          <p id="email" className="text-sm text-gray-700">{user?.email || 'N/A'}</p>
        </div>
        <div className="grid grid-cols-2 items-center gap-4">
          <Label htmlFor="role">Role</Label>
          <p id="role" className="text-sm text-gray-700">{user?.role || 'N/A'}</p>
        </div>
      </CardContent>
    </Card>
  );
}
