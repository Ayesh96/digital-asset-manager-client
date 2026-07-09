import { useState } from 'react';
import { Layout } from '@/components/layout/layout';
import { PageHeader } from '@/components/common/page-header';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useAuth } from '@/hooks/use-auth';
import { customResolver } from '@/globals/constants/customResolver';
import { User as SelectUser, TeamMember, Team } from '@shared/schema';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  UserPlus,
  Shield,
  Mail,
  Trash2,
  Clock,
  MoreVertical,
  ChevronRight,
  User as UserIcon,
  Plus,
  CheckCircle2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getFileUrl } from '@/lib/utils';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Alert, AlertDescription } from '@/components/ui/alert';

const formSchema = z.object({
  email: z.string().email(),
  role: z.enum(['admin', 'member']),
});

const TeamPage = () => {
  const { user, teamMembers, inviteUserMutation, removeTeamMemberMutation, resendInvitationMutation, cancelInvitationMutation, isLoading: isAuthLoading } = useAuth();
  const [isInviteOpen, setIsInviteOpen] = useState(false);


  const { data: team, isLoading: isTeamLoading } = useQuery<Team>({
    queryKey: ['team', user?.teamId],
    queryFn: async () => {
      const res = await apiRequest('GET', `/teams/${user?.teamId}`);
      return res.json();
    },
    enabled: !!user?.teamId
  });

  const isLoading = isAuthLoading || isTeamLoading;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: customResolver(formSchema),
    defaultValues: {
      email: '',
      role: 'member',
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) return;
    inviteUserMutation.mutate({ ...values, teamId: user.teamId! });
  }

  if (isLoading) {
    return (
      <Layout maxWidth='full'>
        <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
          <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
          <p className="text-muted-foreground font-semibold  text-sm">Loading Workspace...</p>
        </div>
      </Layout>
    );
  }

  if (!user) return null;

  const stats = {
    total: teamMembers?.length || 0,
    active: teamMembers?.filter(m => m.status === 'accepted').length || 0,
    pending: teamMembers?.filter(m => m.status === 'pending').length || 0,
  };

  return (
    <Layout maxWidth="full">
      <PageHeader
        title="Team Workspace"
        description="Manage collaborators and customize your brand portal."
      />

      <div className="mb-6 lg:mb-8 mt-[-1rem]">
        <div className="bg-card border-slate-200 dark:border-slate-800 rounded-[2rem] px-4 sm:px-8 py-4 shadow-sm flex items-center justify-between gap-4 sm:gap-8 w-full overflow-x-auto relative overflow-hidden border">
          <div className="text-center flex-1 z-10">
            <p className="text-xs sm:text-sm xl:text-base font-bold text-muted-foreground/40 ">Total</p>
            <p className="text-lg sm:text-xl xl:text-2xl font-black text-foreground">{stats.total}</p>
          </div>
          <div className="w-px h-8 bg-border" />
          <div className="text-center flex-1">
            <p className="text-xs sm:text-sm xl:text-base font-bold text-success ">Active</p>
            <p className="text-lg sm:text-xl xl:text-2xl font-black text-foreground">{stats.active}</p>
          </div>
          <div className="w-px h-8 bg-border" />
          <div className="text-center flex-1">
            <p className="text-xs sm:text-sm xl:text-base font-bold text-warning ">Pending</p>
            <p className="text-lg sm:text-xl xl:text-2xl font-black text-foreground">{stats.pending}</p>
          </div>
        </div>
      </div>

      <div className="pb-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Left Column: Invite Member */}
          {user.role === 'owner' && (
            <div className="md:col-span-4 md:sticky md:top-8 h-fit">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="group bg-card rounded-[2rem] border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden relative border"
              >
                {/* DESIGNER FILLER */}
                <div className="absolute inset-0 pointer-events-none overflow-hidden h-full w-full">
                  <div className="absolute -left-20 -top-20 w-80 h-80 bg-blue-500/10 rounded-full blur-[80px] opacity-40 group-hover:opacity-70 transition-opacity duration-1000" />
                  <div className="absolute top-0 right-0 h-full w-full opacity-[0.04] [mask-image:linear-gradient(to_bottom,white,transparent)]">
                    <svg width="100%" height="100%"><defs><pattern id="invite-grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" /></pattern></defs><rect width="100%" height="100%" fill="url(#invite-grid)" /></svg>
                  </div>
                  <div className="absolute -right-4 top-10 flex flex-col items-center gap-12 text-blue-500 opacity-20">
                    <UserPlus className="w-24 h-24 rotate-12 group-hover:scale-110 group-hover:-rotate-6 transition-all duration-700" />
                    <Mail className="w-16 h-16 -rotate-12 group-hover:-translate-y-4 group-hover:rotate-12 transition-all duration-1000 delay-75" />
                  </div>
                </div>

                <div className="relative z-10 p-6 sm:p-8">
                  <div
                    className="flex items-center justify-between md:block cursor-pointer md:cursor-default"
                    onClick={() => setIsInviteOpen(!isInviteOpen)}
                  >
                    <div className="md:mb-8 z-10 relative">
                      <h2 className="text-lg sm:text-xl xl:text-2xl font-bold text-foreground mb-0.5 md:mb-2">Invite Member</h2>
                    <p className="text-xs sm:text-sm xl:text-base text-muted-foreground font-medium m-0">Add new collaborators to your team.</p>
                  </div>
                  <ChevronRight className={cn("w-5 h-5 text-muted-foreground md:hidden transition-transform z-10 relative", isInviteOpen && "rotate-90")} />
                </div>

                <div className={cn(
                  "overflow-hidden transition-all duration-300 md:!h-auto md:!opacity-100 md:!mt-0 md:block",
                  isInviteOpen ? "h-auto opacity-100 mt-6" : "h-0 opacity-0 mt-0 hidden"
                )}>

                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-bold text-muted-foreground/40 ">Email Address</FormLabel>
                          <FormControl>
                            <Input placeholder="colleague@company.com" {...field} className="h-12 rounded-lg border focus:ring-primary/10" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="role"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-bold text-muted-foreground/40 ">Workspace Role</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="h-12 rounded-lg border">
                                <SelectValue placeholder="Select a role" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="rounded-lg border">
                              <SelectItem value="member">Team Member</SelectItem>
                              <SelectItem value="admin">Admin Access</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button
                      type="submit"
                      className="w-full h-12 rounded-lg bg-primary font-bold shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
                      disabled={!form.formState.isValid || inviteUserMutation.isPending}
                    >
                      {inviteUserMutation.isPending ? "Sending..." : "Send Invitation"}
                    </Button>
                  </form>
                </Form>
                </div>
                </div>
              </motion.div>
            </div>
          )}

          {/* Right Column: Member List */}
          <div className={cn("group md:col-span-8 bg-card rounded-[2.5rem] border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden relative flex flex-col h-fit border", user.role !== 'owner' && "md:col-span-12 max-w-4xl")}>
            {/* DESIGNER FILLER */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden h-full w-full">
              <div className="absolute -right-20 -top-20 w-80 h-80 bg-blue-500/10 rounded-full blur-[80px] opacity-40 group-hover:opacity-70 transition-opacity duration-1000" />
              <div className="absolute top-0 right-0 h-full w-full opacity-[0.04] [mask-image:linear-gradient(to_left,white,transparent)]">
                <svg width="100%" height="100%"><defs><pattern id="team-grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" /></pattern></defs><rect width="100%" height="100%" fill="url(#team-grid)" /></svg>
              </div>
              <div className="absolute right-8 top-1/2 -translate-y-1/2 flex items-center gap-12 text-blue-500 opacity-20 hidden sm:flex">
                <Shield className="w-16 h-16 -rotate-12 group-hover:-translate-y-4 group-hover:rotate-0 transition-all duration-1000" />
                <Users className="w-24 h-24 rotate-12 group-hover:scale-110 group-hover:rotate-6 transition-all duration-700 delay-75" />
              </div>
            </div>

            <div className="relative z-10 p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl xl:text-2xl font-bold text-foreground tracking-tight">Active Team</h3>
            </div>

            <div className="grid gap-4">
              {teamMembers?.map((member, index) => {
                const isOwner = member.role === 'owner';
                const isAdmin = member.role === 'admin';
                const isSelf = member.userId === user?.id;
                const isPending = member.status === 'pending';

                return (
                  <motion.div
                    key={member.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className={cn(
                      "group/item flex flex-col sm:flex-row sm:items-center justify-between p-4 sm:p-6 rounded-[1.5rem] border transition-all duration-300 gap-4 relative z-20",
                      isPending 
                        ? "bg-amber-500/[0.02] border-amber-500/10 hover:border-amber-500/30 hover:shadow-amber-500/5 shadow-sm" 
                        : "bg-background border-slate-200 dark:border-slate-800 hover:border-primary/20 hover:shadow-lg"
                    )}
                  >
                    <div className="flex items-center gap-3 sm:gap-5 overflow-hidden">
                      <Avatar className="w-10 h-10 sm:w-12 sm:h-12 xl:w-14 xl:h-14 shrink-0 border-2 border-background group-hover/item:border-primary/20 transition-all shadow-sm">
                        <AvatarImage src={getFileUrl(member.user.avatar || "")} crossOrigin="use-credentials" />
                        <AvatarFallback className="bg-muted text-muted-foreground font-bold text-xs sm:text-sm xl:text-base">
                          {(member.user.name || member.user.username || "?").slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>

                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap lg:flex-nowrap">
                          <span className="text-sm sm:text-base xl:text-lg font-bold text-foreground tracking-tight truncate">
                            {member.user.name || member.user.username}
                          </span>
                          {isSelf && <span className="text-[10px] sm:text-sm text-primary bg-primary/10 px-1.5 py-0.5 rounded font-black uppercase tracking-tighter shrink-0">You</span>}
                          {isOwner ? (
                            <Badge variant="secondary" className="bg-primary/10 text-primary border-none font-black text-[8px] sm:text-[9px] xl:text-[10px] px-1.5 sm:px-2 rounded-lg shrink-0 tracking-widest">OWNER</Badge>
                          ) : isAdmin ? (
                              <Badge variant="secondary" className="bg-accent text-accent-foreground border-none font-black text-[8px] sm:text-[9px] xl:text-[10px] px-1.5 sm:px-2 rounded-lg shrink-0 tracking-widest">ADMIN</Badge>
                          ) : null}
                        </div>
                        <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm xl:text-base text-muted-foreground font-medium">
                          <Mail className="w-3.5 h-3.5 shrink-0 opacity-50" />
                          <span className="truncate">{member.user.email}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2 w-full sm:w-auto mt-2 sm:mt-0 pt-3 sm:pt-0 border-t sm:border-0 border-border/50">
                      {isPending ? (
                        <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto justify-end sm:pr-2">
                          <span className="flex items-center justify-center gap-1.5 text-xs sm:text-sm xl:text-base font-bold text-amber-500 bg-amber-500/10 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full border border-amber-500/20 w-fit shrink-0 shadow-sm shadow-amber-500/5">
                            <Clock className="w-3.5 h-3.5 shrink-0" /> Pending Invitation
                          </span>
                          {user.role === 'owner' && (
                            <div className="flex items-center gap-1 shrink-0">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="h-8 sm:h-9 rounded-xl text-[10px] sm:text-xs xl:text-sm font-bold hover:bg-amber-500/5 border-amber-500/20 hover:border-amber-500/40 text-amber-500 px-4 transition-all"
                                  onClick={() => resendInvitationMutation.mutate(member.id)}
                                >
                                  Resend
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 sm:h-9 rounded-xl text-[10px] sm:text-xs xl:text-sm font-bold text-destructive hover:bg-destructive/10 px-4 transition-all"
                                  onClick={() => cancelInvitationMutation.mutate(member.id)}
                                >
                                  Cancel
                                </Button>
                            </div>
                          )}
                        </div>
                      ) : (
                          <span className="flex items-center gap-1 sm:gap-1.5 text-xs sm:text-sm xl:text-base font-bold text-success bg-success/10 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full border border-success/20 shrink-0 shadow-sm shadow-success/5">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Active Member
                        </span>
                      )}

                      {user.role === 'owner' && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" disabled={isOwner || isSelf} size="icon" className={cn("h-8 w-8 sm:h-10 sm:w-10 rounded-lg border border-transparent transition-all shrink-0", (isOwner || isSelf) ? "opacity-30" : "hover:bg-muted hover:border-border")}>
                              <MoreVertical className="w-4 h-4 text-muted-foreground/50" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="rounded-2xl border p-2 shadow-xl z-50">
                            <DropdownMenuItem className="rounded-xl px-4 py-2 font-semibold text-xs cursor-pointer">
                              <Shield className="w-3.5 h-3.5 mr-2" /> Change Role
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="rounded-md px-4 py-2 font-semibold text-xs text-destructive focus:text-destructive focus:bg-destructive/10"
                              onClick={() => removeTeamMemberMutation.mutate(member.userId)}
                            >
                              <Trash2 className="w-3.5 h-3.5 mr-2" /> Remove Member
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default TeamPage;