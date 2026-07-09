import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { ChevronRight, FolderIcon, FolderOpen, MoreVertical, Pencil, Trash2 } from 'lucide-react';
import React from 'react';
import { Folder } from '../../shared/schema';

interface FolderCardProps {
  folder: Folder;
  onView: (folderId: string) => void;
  onRename: (folder: Folder) => void;
  onDelete: (folderId: string) => void;
  canRename?: boolean;
  canDelete?: boolean;
}

const FolderCard: React.FC<FolderCardProps> = ({ folder, onView, onRename, onDelete, canRename, canDelete }) => {
  const handleActionClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onView(folder.id)}
      className="group relative cursor-pointer"
    >
      {/* Background Layers for "Stack" depth */}
      <div className="absolute inset-0 bg-slate-200/40 dark:bg-slate-800/40 rounded-[2rem] translate-y-2 scale-[0.96] transition-transform duration-500 group-hover:translate-y-3" />
      <div className="absolute inset-0 bg-slate-100/60 dark:bg-slate-900/40 rounded-[2rem] translate-y-1 scale-[0.98] transition-transform duration-500 group-hover:translate-y-1.5" />

      {/* Main Surface */}
      <div className={cn(
        "relative aspect-[1/1] flex flex-col p-4 sm:p-6 rounded-[2rem] transition-all duration-500",
        "bg-white dark:bg-card border border-slate-200 dark:border-slate-800",
        "shadow-[0_2px_10px_-3px_rgba(0,0,0,0.02),0_12px_30px_-10px_rgba(0,0,0,0.04)]",
        "group-hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1),0_0_0_1px_rgba(var(--primary-rgb),0.1)]",
        "group-hover:border-primary/20",
        "overflow-hidden"
      )}>

        {/* Subtle Ambient Light - Top Right */}
        <div className="absolute -top-16 -right-16 w-32 h-32 bg-primary/5 blur-[50px] rounded-full group-hover:bg-primary/10 transition-colors duration-700" />

        {/* Ambient Light - Bottom Left */}
        <div className="absolute -bottom-10 -left-10 w-24 h-24 bg-primary/3 blur-[40px] rounded-full group-hover:bg-primary/8 transition-colors duration-700" />

        {/* Decorative Ghost Icon - Bottom Right */}
        <FolderOpen className="absolute bottom-4 right-4 w-32 h-32 text-slate-100 dark:text-slate-800/60 opacity-100 group-hover:opacity-60 group-hover:scale-110 group-hover:rotate-3 transition-all duration-700 stroke-[0.75]" />

        {/* Top: Icon & Actions */}
        <div className="flex items-start justify-between">
          <div className="relative">
            {/* Folder "Tab" Highlight */}
            <div className="absolute -top-1.5 -left-1.5 w-8 h-2 bg-primary/30 rounded-full blur-[3px] opacity-0 group-hover:opacity-100 transition-all duration-500 -translate-x-3 group-hover:translate-x-0" />

            <div className="w-12 h-12 bg-gradient-to-br from-slate-50 to-slate-100/80 dark:from-slate-800/60 dark:to-slate-900/60 rounded-2xl flex items-center justify-center border border-slate-200 dark:border-slate-800 group-hover:from-primary/8 group-hover:to-primary/15 group-hover:border-primary/25 transition-all duration-500">
              <FolderIcon
                className="w-7 h-7 text-slate-300 dark:text-slate-600 group-hover:text-primary transition-colors duration-500 stroke-[1.5]"
              />
            </div>
          </div>

          {(canRename || canDelete) && (
            <div className="opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0" onClick={handleActionClick}>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full hover:bg-slate-50 dark:hover:bg-slate-800">
                    <MoreVertical className="h-4 w-4 text-slate-400" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="rounded-2xl border-slate-200 dark:border-slate-800 bg-popover/95 backdrop-blur-2xl shadow-2xl p-2">
                  {canRename && (
                    <DropdownMenuItem onClick={() => onRename(folder)} className="rounded-xl gap-2 font-semibold text-[13px] py-3 cursor-pointer">
                      <Pencil className="h-4 w-4" />
                      <span>Rename Collection</span>
                    </DropdownMenuItem>
                  )}
                  {canDelete && (
                    <DropdownMenuItem
                      onClick={() => onDelete(folder.id)}
                      className="rounded-xl gap-2 font-semibold text-[13px] py-3 text-rose-500 focus:text-rose-500 focus:bg-rose-50 dark:focus:bg-rose-950/30 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>Delete Permanently</span>
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
        </div>

        {/* Labels: Bottom-Aligned */}
        <div className="mt-auto space-y-2">
          <div className="space-y-1">
            <h3 className="text-md font-bold text-slate-900 dark:text-slate-100 leading-tight group-hover:text-primary transition-colors duration-300 truncate">
              {folder.name}
            </h3>
            <p className="text-[11px] font-medium text-slate-400 dark:text-slate-500 tabular-nums">
              {new Date(folder.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </p>
          </div>

          <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-all duration-500 delay-75">
            <div className="w-1.5 h-1.5 rounded-full bg-primary" />
            <span className="text-xs font-bold text-primary/80 uppercase">Open Workspace</span>
            <ChevronRight className="w-3 h-3 text-primary/60" />
          </div>
        </div>

        {/* Modern Accent Bar */}
        <div className="absolute bottom-0 left-0 w-full h-[3px] bg-slate-50 dark:bg-slate-800 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-primary/60 via-primary/40 to-primary/20 w-0 group-hover:w-full transition-all duration-1000 ease-out" />
        </div>
      </div>
    </motion.div>
  );
};

export default FolderCard;
