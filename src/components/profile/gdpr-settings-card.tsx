import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle, 
  AlertDialogTrigger 
} from '@/components/ui/alert-dialog';
import { Download, Trash2, ShieldCheck, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

export function GdprSettingsCard() {
  const { toast } = useToast();
  const [isExporting, setIsExporting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleExportData = async () => {
    setIsExporting(true);
    try {
      // We use a direct fetch because apiRequest (queryClient) is usually for JSON responses,
      // and we want to handle the file download.
      const response = await fetch('/api/users/me/export');
      if (!response.ok) throw new Error('Failed to export data');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `data-export-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Export Successful",
        description: "Your personal data has been downloaded.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Export Failed",
        description: "Could not retrieve your data. Please try again later.",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      const response = await fetch('/api/users/me', { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete account');

      toast({
        title: "Account Deleted",
        description: "Your account and all associated data have been permanently erased.",
      });

      // Redirect to landing page or login
      window.location.href = '/';
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Deletion Failed",
        description: "An error occurred while deleting your account. Please contact support.",
      });
      setIsDeleting(false);
    }
  };

  return (
    <Card className="border-destructive/20 shadow-sm overflow-hidden h-full">
      <CardHeader className="bg-destructive/5 border-b border-destructive/10 pb-4">
        <div className="flex items-center gap-2 text-destructive">
          <ShieldCheck className="w-5 h-5" />
          <CardTitle className="text-lg">Privacy & Data Rights</CardTitle>
        </div>
        <CardDescription>
          Manage your GDPR rights, including data portability and the right to erasure.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-6 space-y-6">
        <div className="space-y-4">
          <div className="flex flex-col gap-2">
            <h4 className="text-sm font-semibold flex items-center gap-2">
              <Download className="w-4 h-4 text-primary" />
              Data Portability
            </h4>
            <p className="text-sm text-muted-foreground">
              Download a machine-readable archive of your profile, teams, assets, and comments.
            </p>
            <Button 
              variant="outline" 
              className="w-fit" 
              onClick={handleExportData}
              disabled={isExporting}
            >
              {isExporting ? "Preparing Export..." : "Download My Data (JSON)"}
            </Button>
          </div>

          <div className="pt-4 border-t border-border">
            <div className="flex flex-col gap-2">
              <h4 className="text-sm font-semibold flex items-center gap-2 text-destructive">
                <Trash2 className="w-4 h-4" />
                Danger Zone
              </h4>
              <p className="text-sm text-muted-foreground">
                Permanently delete your account and all associated data. This action cannot be undone.
              </p>
              
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="w-fit gap-2">
                    <Trash2 className="w-4 h-4" />
                    Delete Account
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2 text-destructive">
                      <AlertTriangle className="w-5 h-5" />
                      Are you absolutely sure?
                    </AlertDialogTitle>
                    <AlertDialogDescription className="space-y-3 pt-2">
                      <p>
                        This action will <strong>permanently delete</strong> your account and:
                      </p>
                      <ul className="list-disc pl-5 space-y-1">
                        <li>Purge all your personal information.</li>
                        <li>Delete any teams where you are the sole owner.</li>
                        <li>Permanently erase all files and assets you have uploaded.</li>
                      </ul>
                      <p className="font-semibold text-foreground pt-2">
                        This process is irreversible and complies with GDPR's right to erasure.
                      </p>
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction 
                      onClick={handleDeleteAccount}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      disabled={isDeleting}
                    >
                      {isDeleting ? "Deleting..." : "Yes, Delete Everything"}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
