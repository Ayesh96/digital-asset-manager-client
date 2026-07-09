import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { Download, Info, Loader2, Pin, X } from "lucide-react";
import logo from '@/assets/logo.svg';

interface PublicShareHeaderProps {
    brandingConfig?: Record<string, any> | null;
    teamName?: string;
    enableCommenting?: boolean;
    downloadable?: boolean;
    isPinMode: boolean;
    guestName?: string | null;
    isImageAsset?: boolean;
    onTogglePinMode: () => void;
    onDownload: () => void;
    isDownloading?: boolean;
    isSidebarOpen: boolean;
    onToggleSidebar: () => void;
    onIdentify: () => void;
}

export function PublicShareHeader({
    brandingConfig,
    teamName,
    enableCommenting,
    downloadable,
    isPinMode,
    guestName,
    isImageAsset = true,
    onTogglePinMode,
    onDownload,
    isDownloading,
    isSidebarOpen,
    onToggleSidebar,
    onIdentify
}: PublicShareHeaderProps) {
    const baseUrl = import.meta.env.VITE_ASSET_URL || "";
    const displayLogoUrl = brandingConfig?.logoUrl
        ? brandingConfig.logoUrl.startsWith("http")
            ? brandingConfig.logoUrl
            : baseUrl + brandingConfig.logoUrl
        : null;

    const handlePinModeClick = () => {
        if (!guestName) {
            onIdentify();
            return;
        }
        onTogglePinMode();
    };

    return (
        <header className="h-16 border-b bg-background/80 backdrop-blur-md flex items-center justify-between px-6 z-50 shrink-0">
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2.5">
                    {displayLogoUrl ? (
                        <img src={displayLogoUrl} alt={teamName} className="h-10 w-10 sm:h-14 sm:w-14 object-contain" />
                    ) : (
                        <>
                                <img src={logo} alt="Digital Asset Manager logo" className="h-10 w-10 sm:h-14 sm:w-14" />
                                <span className="text-xl font-bold tracking-tight text-foreground hidden md:block">Digital Asset Manager</span>
                        </>
                    )}
                </div>
                <Separator orientation="vertical" className="h-6 mx-2" />
                <div className="flex flex-col">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/50 leading-none mb-1">Shared by</span>
                    <span className="text-sm font-bold text-foreground">{teamName || "Workspace"}</span>
                </div>
            </div>

            <div className="flex items-center gap-3">
                {enableCommenting && isImageAsset && (
                    <Button
                        variant={isPinMode ? "default" : "outline"}
                        size="sm"
                        className={cn(
                            "h-9 rounded-full px-3 sm:px-4 font-semibold border-2 transition-all duration-300",
                            isPinMode
                                ? "bg-primary border-primary shadow-[0_0_20px_rgba(var(--primary-rgb),0.3)] text-white"
                                : "bg-white border-primary/20 text-primary hover:text-primary transition-all active:scale-95 shadow-sm"
                        )}
                        onClick={handlePinModeClick}
                    >
                        <Pin className={cn("h-4 w-4 sm:mr-2", isPinMode && "animate-bounce")} />
                        <span className="hidden sm:inline">{isPinMode ? "Click Image to Pin" : "Annotate Image"}</span>
                    </Button>
                )}
                {downloadable && (
                    <Button
                        id="download-button"
                        variant="outline"
                        size="sm"
                        className="h-9 rounded-full px-3 sm:px-4 font-semibold border-2 transition-all duration-300 bg-white border-primary/20 text-primary hover:text-primary transition-all active:scale-95 shadow-sm"
                        onClick={onDownload}
                        disabled={isDownloading}
                    >
                        {isDownloading ? (
                            <Loader2 className="sm:mr-2 h-4 w-4 animate-spin" />
                        ) : (
                                <Download className="sm:mr-2 h-4 w-4" />
                        )}
                        <span className="hidden sm:inline">Download</span>
                    </Button>
                )}
                <Button
                    id="actions-toggle-button"
                    size="sm"
                    variant="ghost"
                    className={cn(
                        "h-9 rounded-full px-3 sm:px-4 font-semibold border-2 transition-all duration-300 sm:w-36 justify-center shadow-sm",
                        isSidebarOpen
                            ? "bg-primary border-primary text-white hover:text-primary"
                            : "bg-white border-primary/20 text-primary hover:text-primary"
                    )}
                    onClick={onToggleSidebar}
                >
                    {isSidebarOpen ? (
                        <>
                            <X className="h-4 w-4 sm:mr-2" />
                            <span className="hidden sm:inline">Hide Info</span>
                        </>
                    ) : (
                        <>
                                <Info className="h-4 w-4 sm:mr-2" />
                                <span className="hidden sm:inline">Show Info</span>
                        </>
                    )}
                </Button>
            </div>
        </header>
    );
}
