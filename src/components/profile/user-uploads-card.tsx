import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';

export function UserUploadsCard() {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Your Uploads</CardTitle>
        <CardDescription>View and manage your uploaded assets.</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-500">
          Your uploaded assets will appear here. (Feature coming soon!)
        </p>
      </CardContent>
    </Card>
  );
}
