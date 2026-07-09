import { useState } from 'react';
import { useAuth } from '../../hooks/use-auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Label } from '../ui/label';
import { Button } from '../ui/button';
import { Pencil } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { profileInfoFormSchema } from './profile-schemas';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '../ui/form';
import { Input } from '../ui/input';
import { useToast } from '../../hooks/use-toast';
import { api } from '../../lib/api';
import { Loader2 } from 'lucide-react';
import { queryClient } from '../../lib/queryClient';
import { API_USER } from '../../globals/constants/endpoints';

export function ProfileInfoCard() {
    const { user } = useAuth();
    const { toast } = useToast();
    const [isEditing, setIsEditing] = useState(false);

    const form = useForm<z.infer<typeof profileInfoFormSchema>>({
        resolver: zodResolver(profileInfoFormSchema),
        defaultValues: {
            name: user?.name || '',
        },
    });

    const handleUpdate = async (values: z.infer<typeof profileInfoFormSchema>) => {
        try {
            const updatedUser = await api.updateUserName(user!.id, values.name);
            queryClient.setQueryData([API_USER], updatedUser);
            toast({
                title: 'Profile updated successfully!',
                variant: 'success',
            });
            setIsEditing(false);
        } catch (error: any) {
            toast({
                title: 'Failed to update profile.',
                description: error.message || 'An unexpected error occurred.',
                variant: 'destructive',
            });
        }
    };

    const handleCancel = () => {
        form.reset({ name: user?.name || '' });
        setIsEditing(false);
    };

    return (
        <Card className="w-full h-full relative">
            <CardHeader>
                <CardTitle>Profile Information</CardTitle>
                <CardDescription>Your personal details.</CardDescription>
                <Button variant="ghost" size="icon" className="absolute top-4 right-4" onClick={() => setIsEditing(!isEditing)}>
                    <Pencil className="h-4 w-4" />
                </Button>
            </CardHeader>
            <CardContent className="space-y-4">
                {isEditing ? (
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(handleUpdate)} className="space-y-4">
                            <FormField
                                control={form.control}
                                name="name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel htmlFor="name">Name</FormLabel>
                                        <FormControl>
                                            <Input id="name" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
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
                            <div className="flex space-x-2">
                                <Button type="submit" disabled={form.formState.isSubmitting}>
                                    {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Save
                                </Button>
                                <Button type="button" variant="outline" onClick={handleCancel}>
                                    Cancel
                                </Button>
                            </div>
                        </form>
                    </Form>
                ) : (
                    <>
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
                    </>
                )}
            </CardContent>
        </Card>
    );
}
