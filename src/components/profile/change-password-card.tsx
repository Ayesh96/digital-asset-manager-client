import { useAuth } from '../../hooks/use-auth';
import { useToast } from '../../hooks/use-toast';
import { api } from '../../lib/api';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { passwordFormSchema } from './profile-schemas';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '../ui/form';
import { Loader2 } from 'lucide-react';
import { PasswordInput } from '../ui/password-input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { customResolver } from '@/globals/constants/customResolver';

export function ChangePasswordCard() {
    const { user } = useAuth();
    const { toast } = useToast();

    const passwordForm = useForm<z.infer<typeof passwordFormSchema>>({
        resolver: customResolver(passwordFormSchema),
        mode: 'all',
        defaultValues: {
            currentPassword: '',
            newPassword: '',
            confirmNewPassword: '',
        },
    });

    const handleChangePassword = async (values: z.infer<typeof passwordFormSchema>) => {
        try {
            await api.changePassword(user!.id, {
                currentPassword: values.currentPassword,
                newPassword: values.newPassword,
            });
            toast({
                title: 'Password updated successfully!',
                variant: 'success',
            });
            passwordForm.reset();
        } catch (error: any) {
            toast({
                title: 'Failed to update password.',
                description: error.message || 'An unexpected error occurred.',
                variant: 'destructive',
            });
        }
    };

    return (
        <Card className="w-full h-full">
            <CardHeader>
                <CardTitle>Change Password</CardTitle>
                <CardDescription>Update your account's password.</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...passwordForm}>
                    <form onSubmit={passwordForm.handleSubmit(handleChangePassword)} className="space-y-4">
                        <FormField
                            control={passwordForm.control}
                            name="currentPassword"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel htmlFor="current-password">Current Password</FormLabel>
                                    <FormControl>
                                        <PasswordInput
                                            id="current-password"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={passwordForm.control}
                            name="newPassword"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel htmlFor="new-password">New Password</FormLabel>
                                    <FormControl>
                                        <PasswordInput
                                            id="new-password"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={passwordForm.control}
                            name="confirmNewPassword"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel htmlFor="confirm-new-password">Confirm New Password</FormLabel>
                                    <FormControl>
                                        <PasswordInput
                                            id="confirm-new-password"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button type="submit" disabled={passwordForm.formState.isSubmitting}>
                            {passwordForm.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Change Password
                        </Button>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
}
