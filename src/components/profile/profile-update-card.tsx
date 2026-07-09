import { useState, useRef } from 'react';
import { useAuth } from '../../hooks/use-auth';
import { Button } from '../ui/button';
import { useToast } from '../../hooks/use-toast';
import { api } from '../../lib/api';
import { Loader2, Upload } from 'lucide-react';
import { Card } from '../ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { queryClient } from '../../lib/queryClient';
import { API_USER } from '../../globals/constants/endpoints';


import { getFileUrl } from '../../lib/utils';

export function ProfileUpdateCard() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(getFileUrl(user?.avatar || ""));
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarUpdate = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!avatarFile) {
      toast({
        title: 'No avatar selected.',
        description: 'Please select an image to upload as your avatar.',
        variant: 'destructive',
      });
      return;
    }

    try {
      setIsUploadingAvatar(true);
      const formData = new FormData();
      formData.append('avatar', avatarFile);

      const updatedUser = await api.updateUserAvatar(user!.id, formData);

      queryClient.setQueryData([API_USER], updatedUser);
      toast({
        title: 'Profile updated successfully!',
        variant: 'success',
      });
      setAvatarFile(null); // Clear selected file after upload
      setAvatarPreview(getFileUrl(updatedUser.avatar)); // Set preview to the newly uploaded avatar
    } catch (error: any) {
      toast({
        title: 'Failed to update profile.',
        description: error.message || 'An unexpected error occurred.',
        variant: 'destructive',
      });
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files ? e.target.files[0] : null;
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleCancel = (e: React.MouseEvent) => {
    e.stopPropagation();
    setAvatarFile(null);
    setAvatarPreview(getFileUrl(user?.avatar || ""));
  };

  const triggerFileSelect = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };


  return (
    <Card className="w-full h-full max-h-[450px] relative group cursor-pointer" onClick={!avatarFile ? triggerFileSelect : undefined}>
      <Avatar className="w-full h-full rounded-md max-h-[450px]">
        <AvatarImage src={avatarPreview || undefined} alt="Avatar" className="object-cover rounded-md max-h-[450px]" />
        <AvatarFallback className="text-4xl rounded-md">{user?.name ? user.name[0] : 'U'}</AvatarFallback>
      </Avatar>

      {!avatarFile && (
        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-md">
          <div className="text-white text-center">
            <Upload className="mx-auto h-8 w-8" />
            <p>Update Image</p>
          </div>
        </div>
      )}

      {avatarFile && (
        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-md z-10">
          <div className="flex space-x-4">
            <Button onClick={handleAvatarUpdate} disabled={isUploadingAvatar}>
              {isUploadingAvatar && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Upload
            </Button>
            <Button onClick={handleCancel} variant="outline">Cancel</Button>
          </div>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleAvatarChange}
        className="hidden"
      />
    </Card>
  );
}