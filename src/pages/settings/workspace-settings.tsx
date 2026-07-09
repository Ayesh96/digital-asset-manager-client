import { useState } from 'react';
import { Layout } from '@/components/layout/layout';
import { PageHeader } from '@/components/common/page-header';
import { BrandingForm } from '@/components/team/branding-form';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useAuth } from '@/hooks/use-auth';
import { Team } from '@shared/schema';
import { motion } from 'framer-motion';
import { ShieldCheck, CheckCircle2, Pin, Download } from 'lucide-react';

const WorkspaceSettingsPage = () => {
  const { user, isLoading: isAuthLoading } = useAuth();
  const [previewConfig, setPreviewConfig] = useState<any>({ primaryColor: "#3b82f6" });
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  const { data: team, isLoading: isTeamLoading } = useQuery<Team>({
    queryKey: ['team', user?.teamId],
    queryFn: async () => {
      const res = await apiRequest('GET', `/teams/${user?.teamId}`);
      return res.json();
    },
    enabled: !!user?.teamId
  });

  const isLoading = isAuthLoading || isTeamLoading;

  if (isLoading) {
    return (
      <Layout maxWidth="full">
        <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
          <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
          <p className="text-muted-foreground font-semibold text-sm">Loading Settings...</p>
        </div>
      </Layout>
    );
  }

  if (!user) return null;

  return (
    <Layout maxWidth="full">
      <PageHeader
        title="Workspace Settings"
        description="Manage your team members and customize your brand portal."
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="group bg-card dark:bg-card backdrop-blur-xl rounded-[2.5rem] border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden relative border h-full transition-all hover:shadow-2xl">
            {/* DESIGNER FILLER */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden h-full w-full">
              <div className="absolute -left-20 -top-20 w-80 h-80 bg-blue-500/10 rounded-full blur-[80px] opacity-40 group-hover:opacity-70 transition-opacity duration-1000" />
              <div className="absolute top-0 right-0 h-full w-full opacity-[0.04] [mask-image:linear-gradient(to_bottom,white,transparent)]">
                <svg width="100%" height="100%"><defs><pattern id="workspace-grid-1" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" /></pattern></defs><rect width="100%" height="100%" fill="url(#workspace-grid-1)" /></svg>
              </div>
            </div>

            <div className="relative z-10 p-6 sm:p-10">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 bg-primary/10 rounded-2xl flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5 text-primary" />
                </div>
                <div className="text-left">
                  <h2 className="text-xl font-bold text-foreground tracking-tight">Brand Identity</h2>
                  <p className="text-sm text-muted-foreground/40 font-semibold ">Workspace Personalization</p>
                </div>
              </div>
              <BrandingForm
                teamId={String(user.teamId ?? "")}
                initialValues={team?.brandingConfig}
                onChange={setPreviewConfig}
                onLogoChange={setLogoPreview}
              />
            </div>
          </div>

          <div className="group bg-card dark:bg-card backdrop-blur-xl rounded-[2.5rem] border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden relative border h-full transition-all hover:shadow-2xl">
            {/* DESIGNER FILLER */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden h-full w-full">
              <div className="absolute -right-20 -top-20 w-80 h-80 bg-blue-500/10 rounded-full blur-[80px] opacity-40 group-hover:opacity-70 transition-opacity duration-1000" />
              <div className="absolute top-0 right-0 h-full w-full opacity-[0.04] [mask-image:linear-gradient(to_left,white,transparent)]">
                <svg width="100%" height="100%"><defs><pattern id="workspace-grid-2" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" /></pattern></defs><rect width="100%" height="100%" fill="url(#workspace-grid-2)" /></svg>
              </div>
              <div className="absolute right-0 sm:right-8 top-12 opacity-[0.05] flex flex-col items-center gap-12 text-foreground pointer-events-none">
                <CheckCircle2 className="w-40 h-40 rotate-12 transition-transform group-hover:scale-110 group-hover:rotate-6 duration-700" />
              </div>
            </div>

            <div className="relative z-10 p-6 sm:p-10 text-left">
              <h3 className="text-2xl font-bold tracking-tight mb-4 text-foreground">Preview Portal</h3>
              <p className="text-muted-foreground text-sm font-medium mb-8 leading-relaxed">
                Custom branding ensures your clients see your logo and identity on all shared assets. This creates a cohesive, professional experience.
              </p>

              <div className="h-[450px] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden flex flex-col bg-background relative z-10 font-sans transition-colors duration-500">
                {/* Header Mockup */}
                <header className="h-14 border-b border-slate-100 dark:border-slate-800 bg-background/80 backdrop-blur-md flex items-center justify-between px-4 shrink-0 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center">
                      {logoPreview ? (
                        <img src={logoPreview} alt="Logo" className="h-8 w-8 object-contain" />
                      ) : (
                        <div className="h-8 w-8 bg-muted rounded-md flex items-center justify-center">
                          <CheckCircle2 className="w-4 h-4 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                    <div className="h-5 w-px bg-slate-200 dark:bg-slate-800 max-sm:hidden" />
                    <div className="flex flex-col max-sm:hidden">
                      <span className="text-[8px] font-bold uppercase tracking-wider text-muted-foreground/50 leading-none mb-0.5">Shared by</span>
                      <span className="text-xs font-bold text-foreground truncate max-w-[120px]">{team?.name || "Workspace"}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div
                      className="h-7 rounded-full px-2.5 font-semibold border-2 transition-all flex items-center gap-1.5 shadow-sm bg-background"
                      style={{ borderColor: `${previewConfig?.primaryColor || "#3b82f6"}33`, color: previewConfig?.primaryColor || "#3b82f6" }}
                    >
                      <Pin className="w-3 h-3" />
                      <span className="text-[10px] hidden sm:inline">Annotate Image</span>
                    </div>
                    <div
                      className="h-7 rounded-full px-2.5 font-semibold border-2 transition-all flex items-center gap-1.5 shadow-sm bg-background"
                      style={{ borderColor: `${previewConfig?.primaryColor || "#3b82f6"}33`, color: previewConfig?.primaryColor || "#3b82f6" }}
                    >
                      <Download className="w-3 h-3" />
                      <span className="text-[10px] hidden sm:inline">Download</span>
                    </div>
                  </div>
                </header>

                {/* Main Body Mockup */}
                <main className="flex-1 bg-muted/20 relative flex flex-col p-4 sm:p-6 items-center overflow-hidden transition-colors duration-500">
                  <div className="w-full max-w-sm shrink-0 h-40 bg-card border border-slate-100 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden flex flex-col relative transition-colors duration-500">
                    {/* Asset Preview area */}
                    <div className="flex-1 flex items-center justify-center bg-slate-100/50 dark:bg-slate-950/50 relative overflow-hidden group">
                      <div className="absolute inset-0 opacity-10 blur-2xl transition-opacity group-hover:opacity-20" style={{ backgroundColor: previewConfig?.primaryColor || "#3b82f6" }} />
                      <div className="w-20 h-20 rounded-2xl bg-card shadow-2xl flex items-center justify-center border border-slate-100 dark:border-slate-800 z-10 transition-transform group-hover:scale-[1.05]">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center relative shadow-inner overflow-hidden">
                          <div className="absolute inset-0 opacity-20" style={{ backgroundColor: previewConfig?.primaryColor || "#3b82f6" }} />
                          <div className="w-4 h-4 rounded-sm" style={{ backgroundColor: previewConfig?.primaryColor || "#3b82f6" }} />
                        </div>
                      </div>

                      {/* Fake Annotation Pin */}
                      <div className="absolute top-[25%] left-[30%] w-5 h-5 rounded-full flex items-center justify-center text-white text-[9px] font-bold shadow-md border-2 border-white dark:border-slate-900" style={{ backgroundColor: previewConfig?.primaryColor || "#3b82f6" }}>
                        1
                      </div>
                    </div>
                  </div>

                  {/* Comments Section Mockup */}
                  <div className="w-full max-w-sm mt-4 p-4 bg-card border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xl flex flex-col gap-3 transition-colors duration-500">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-50 dark:border-slate-800/50">
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 text-primary" style={{ color: previewConfig?.primaryColor || "#3b82f6" }}>
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
                        </div>
                        <div className="text-xs font-bold text-foreground">Discussion</div>
                      </div>
                      <div className="h-5 rounded-full px-2 text-[9px] font-bold flex items-center bg-muted text-muted-foreground">1</div>
                    </div>

                    <div className="flex items-start gap-3 mt-1">
                      <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-[10px] font-bold text-muted-foreground shrink-0 border border-slate-200 dark:border-slate-800">
                        G
                      </div>
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2">
                          <div className="text-[11px] font-bold text-foreground">Guest Client</div>
                          <div className="text-[9px] font-bold text-muted-foreground/40 uppercase">Just now</div>
                        </div>

                        <div className="bg-muted/50 p-3 rounded-xl rounded-tl-none border border-slate-100 dark:border-slate-800/50 space-y-2">
                          <div className="h-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full" />
                          <div className="h-2 w-2/3 bg-slate-200 dark:bg-slate-700 rounded-full" />
                        </div>

                        <div className="mt-2 flex">
                          <div className="h-6 px-3 rounded-full text-[9px] font-bold uppercase tracking-wider border flex items-center shadow-sm text-white" style={{ backgroundColor: previewConfig?.primaryColor || "#3b82f6", borderColor: previewConfig?.primaryColor || "#3b82f6" }}>
                            Post Reply
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </main>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </Layout>
  );
};

export default WorkspaceSettingsPage;
