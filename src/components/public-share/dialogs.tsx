import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { WorkflowStatus } from "@shared/schema";
import { UseFormReturn } from "react-hook-form";

interface GuestIdentityDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    form: UseFormReturn<{ name: string }>;
    onSubmit: (values: { name: string }) => void;
}

export function GuestIdentityDialog({ open, onOpenChange, form, onSubmit }: GuestIdentityDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md bg-card">
                <DialogHeader>
                    <DialogTitle>Welcome to the Workspace! 👋</DialogTitle>
                    <DialogDescription>
                        Could you please let us know your name? This helps the team know who is dropping feedback and collaborating with them.
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormControl>
                                        <Input placeholder="Your Name" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <DialogFooter>
                            <Button type="submit" className="w-full">Continue</Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}

interface StatusConfirmDialogProps {
    pendingStatus: WorkflowStatus | null;
    onClose: () => void;
    onConfirm: () => void;
}

export function StatusConfirmDialog({ pendingStatus, onClose, onConfirm }: StatusConfirmDialogProps) {
    return (
        <AlertDialog open={!!pendingStatus} onOpenChange={(open) => !open && onClose()}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This will change the asset status to <span className="font-bold capitalize">{pendingStatus?.replace('-', ' ')}</span>.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={(e) => {
                        e.preventDefault();
                        onConfirm();
                    }} className={cn(
                        "text-white transition-colors",
                        pendingStatus === WorkflowStatus.Approved && "bg-primary hover:bg-primary/80 focus:ring-primary",
                        pendingStatus === WorkflowStatus.Rejected && "bg-red-600 hover:bg-red-700 focus:ring-red-600",
                        pendingStatus === WorkflowStatus.PendingReview && "bg-amber-600 hover:bg-amber-700 focus:ring-amber-600"
                    )}>
                        Confirm Change
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
