import { useState, useEffect, useCallback, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/hooks/use-auth';
import type { CommentWithUser } from '@shared/schema';
import { MentionsInput, Mention, SuggestionDataItem } from 'react-mentions';
import commentMentionStyles from './commentMentionStyles';
import {
  MessageSquare,
  Send,
  RotateCcw,
  X,
  Layers,
  Clock,
  User,
  Pin,
  AlignLeft
} from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { cn, getFileUrl } from "@/lib/utils";
import { useAnalytics } from '@/hooks/use-analytics';

interface CommentSectionProps {
  assetVersionId: string;
  pendingCoords?: { x: number; y: number } | null;
  onClearCoords?: () => void;
  // External data props
  comments?: any[];
  isLoading?: boolean;
  onCommentAdded?: () => void;
  // Public mode props
  publicToken?: string;
  guestName?: string | null;
  onIdentify?: () => void;
  isIdentifying?: boolean;
  videoTimestamp?: number | null;
  onClearTimestamp?: () => void;
  onSeek?: (commentId: string) => void;
  activeCommentId?: string | null;
  isLocked?: boolean;
}




interface UserMention extends SuggestionDataItem {
  id: string;
  display: string;
  avatar?: string;
}

function formatTimeAgo(dateString: string) {
  const now = new Date();
  const then = new Date(dateString);
  const diffInSeconds = Math.floor((now.getTime() - then.getTime()) / 1000);

  if (diffInSeconds < 60) return 'Just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  return then.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function formatDuration(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

const parseTimestamp = (ts: string | number): number => {
  if (typeof ts === 'number') return ts;
  const parts = String(ts).split(':').map(Number);
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0];
};

const CommentItem = ({
  comment,
  onReply,
  pinNumber,
  isReply = false,
  teamMembers,
  guestName,
  onSeek,
  isLocked,
  isActive,
  activeCommentId
}: {
  comment: any,
  onReply: (c: any) => void,
  pinNumber?: number,
  isReply?: boolean,
  teamMembers: UserMention[],
    guestName?: string | null,
  onSeek?: (commentId: string) => void,
  isLocked?: boolean,
  isActive?: boolean,
  activeCommentId?: string | null
}) => {

  return (
    <div
      id={`comment-${comment.id}`}
      className={cn(
      "group animate-in fade-in slide-in-from-bottom-4 duration-500 w-full",
        isReply ? "pl-8 relative" : "",
        isActive ? "z-10" : ""
    )}>
      {isReply && <div className="absolute left-0 top-7 w-6 h-px bg-slate-200 dark:bg-slate-800" />}
      <div className="flex items-start gap-4 sm:gap-6">
        <div className="flex-shrink-0 mt-1">
          <div className="relative">
            <div className={cn(
              "rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center border-2 shadow-sm font-bold transition-all duration-300",
              isReply ? "w-8 h-8 sm:w-10 sm:h-10 text-xs sm:text-sm" : "w-10 h-10 sm:w-14 sm:h-14 text-base sm:text-xl",
              isActive ? "border-primary scale-110" : "border-transparent text-muted-foreground group-hover:text-primary group-hover:border-primary/30"
            )}>

              {comment.user?.avatar ? (
                <Avatar className="w-full h-full">
                  <AvatarImage src={getFileUrl(comment.user.avatar)} />
                  <AvatarFallback>{comment.user.name[0]}</AvatarFallback>
                </Avatar>
              ) : (

                  (comment.user?.name || comment.guestName || 'G')[0]?.toUpperCase()
                )
              }
            </div>
            {comment.xCoord !== null && !isReply && pinNumber && (
              <div className="absolute -top-1 -right-1 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center shadow-lg border-2 border-background">
                <span className="text-white font-bold text-sm">{pinNumber}</span>
              </div>
            )}
            {guestName && (comment.guestName === guestName) && (
              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-background rounded-full flex items-center justify-center shadow-sm border border-slate-200 dark:border-slate-800">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              </div>
            )}
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="group/bubble relative">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-2 px-1">
              <span className="text-xs sm:text-sm font-bold text-foreground tracking-tight">
                {comment.user ? comment.user.name : comment.guestName || 'Guest'}
              </span>
              {comment.videoTimestamp && (
                <>
                  <Separator orientation="vertical" className="h-3 bg-slate-200 dark:bg-slate-800" />
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-5 px-2 text-[11px] font-bold text-primary bg-primary/5 hover:bg-primary/10 rounded-full flex items-center gap-1.5 border border-primary/10"
                    onClick={() => onSeek?.(comment.id)}
                  >
                    <Clock className="w-3 h-3" />
                    {formatDuration(parseTimestamp(comment.videoTimestamp))}
                  </Button>
                </>
              )}
              <Separator orientation="vertical" className="hidden sm:block h-3 bg-slate-200 dark:bg-slate-800" />
              <span className="text-[10px] sm:text-sm font-bold text-muted-foreground/60 uppercase tracking-[0.1em]">
                {formatTimeAgo(comment.createdAt)}
              </span>
            </div>

            <div className="p-4 sm:p-6 bg-card border border-slate-200 dark:border-slate-800 rounded-2xl sm:rounded-[2rem] rounded-tl-none shadow-[0_2px_15px_-3px_rgba(0,0,0,0.02)] dark:shadow-none group-hover/bubble:shadow-xl group-hover/bubble:shadow-slate-200/40 dark:group-hover/bubble:shadow-slate-900/40 group-hover/bubble:border-primary/5 transition-all duration-500">
              <p
                className="text-sm sm:text-[15px] text-foreground/80 leading-[1.6] font-medium whitespace-pre-wrap"
                dangerouslySetInnerHTML={{
                  __html: comment.content.replace(/@\[([^\]]+)\]\(([^)]+)\)/g, (match: string, display: string, id: string) => {
                    const mentionedUser = teamMembers.find(m => m.id == id);
                    return mentionedUser ? `<span class="text-primary font-semibold">@${mentionedUser.display}</span>` : match;
                  })
                }}
              />

              {!isLocked && (
                <div className="mt-3 sm:mt-5 flex items-center gap-4 opacity-100 sm:opacity-0 group-hover/bubble:opacity-100 transition-opacity duration-300">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 sm:h-8 rounded-full px-3 sm:px-4 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-muted-foreground hover:text-primary hover:bg-primary/5 group/btn border border-transparent hover:border-primary/10"
                    onClick={() => {
                      onReply(comment);
                      const element = document.getElementById('comment-form');
                      element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }}
                  >
                    <MessageSquare className="w-3.5 h-3.5 mr-2 transition-transform group-hover/btn:-rotate-12" />
                    Reply
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Nested Replies */}
          {comment.replies && comment.replies.length > 0 && (
            <div className="mt-4 sm:mt-6 space-y-4 sm:space-y-6 border-l border-slate-200 dark:border-slate-800 ml-1 sm:ml-2">
              {comment.replies.map((reply: any) => (
                <CommentItem
                  key={reply.id}
                  comment={reply}
                  onReply={onReply}
                  isReply={true}
                  teamMembers={teamMembers}
                  guestName={guestName}
                  onSeek={onSeek}
                  isLocked={isLocked}
                  isActive={activeCommentId === reply.id}
                  activeCommentId={activeCommentId}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export function CommentSection({
  assetVersionId,
  pendingCoords,
  onClearCoords,
  comments: externalComments,
  isLoading: externalIsLoading,
  onCommentAdded,
  publicToken,
  guestName,
  onIdentify,
  isIdentifying,
  videoTimestamp,
  onClearTimestamp,
  onSeek,
  activeCommentId,
  isLocked
}: CommentSectionProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { trackComment, trackAnnotation } = useAnalytics();
  const [activeTab, setActiveTab] = useState<'all' | 'annotated' | 'general'>('general');
  const [newComment, setNewComment] = useState('');
  const [replyTo, setReplyTo] = useState<any | null>(null);
  const inputRef = useRef<any>(null);
  const { data: internalComments = [], isLoading: internalIsLoading } = useQuery<CommentWithUser[]>({
    queryKey: publicToken ? ['public-comments', publicToken] : ['comments', assetVersionId],
    queryFn: async () => {
      if (publicToken) {
        return api.getCommentsByToken(publicToken);
      }
      const response = await apiRequest('GET', `/asset-versions/${assetVersionId}/comments`);
      return response.json();
    },
    enabled: !externalComments,
  });

  const allComments = (externalComments || internalComments) as any[];
  const loading = (externalComments ? externalIsLoading : internalIsLoading);

  // Auto-switch to annotated tab if an annotated comment is selected or pinned
  useEffect(() => {
    if (activeCommentId && allComments.length > 0) {
      const isAnnotated = allComments.some(c =>
        c.id === activeCommentId && (c.xCoord !== null || c.videoTimestamp !== null)
      );
      if (isAnnotated) setActiveTab('annotated');
    }
  }, [activeCommentId, allComments]);

  useEffect(() => {
    if (pendingCoords || (videoTimestamp !== undefined && videoTimestamp !== null)) {
      setActiveTab('annotated');
    }
  }, [pendingCoords, videoTimestamp]);

  const { data: teamMembers = [] } = useQuery<UserMention[]>({
    queryKey: ['teamMembers'],
    queryFn: async () => {
      const response = await apiRequest('GET', `/teams/current-team/members`);
      const data = await response.json();
      return data.map((member: any) => ({
        id: member.user.id,
        display: member.user.name,
        avatar: member.user.avatar,
      }));
    },
    enabled: !!user,
  });

  const createCommentMutation = useMutation({
    mutationFn: async ({ content, parentId, xCoord, yCoord, videoTimestamp }: { content: string, parentId?: string, xCoord?: number, yCoord?: number, videoTimestamp?: number | null }) => {
      if (publicToken) {
        if (!guestName) {
          if (onIdentify) onIdentify();
          throw new Error("Guest name required");
        }
        return api.addGuestComment(publicToken, {
          guestName,
          content,
          parentId,
          xCoord,
          yCoord,
          videoTimestamp: videoTimestamp?.toString()
        });
      }
      const response = await apiRequest('POST', `/asset-versions/${assetVersionId}/comments`, {
        content,
        parentId,
        xCoord,
        yCoord,
        videoTimestamp: videoTimestamp?.toString()
      });
      return response.json();
    },
    onSuccess: () => {
      if (externalComments && onCommentAdded) {
        onCommentAdded();
      } else {
        queryClient.invalidateQueries({ queryKey: publicToken ? ['public-comments', publicToken] : ['comments', assetVersionId] });
      }
      trackComment(assetVersionId);
      setNewComment('');
      setReplyTo(null);
      if (onClearCoords) onClearCoords();
      toast({ title: 'Success', description: 'Comment added successfully!' });
    },
    onError: (error: Error) => {
      if (error.message !== "Guest name required") {
        toast({ title: 'Error', description: error.message, variant: 'destructive' });
      }
    },
  });

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (newComment.trim()) {
      const contentToSend = newComment.replace(/@\[([^\]]+)\]\(([^)]+\))/g, '@$1');
      createCommentMutation.mutate({
        content: contentToSend,
        parentId: replyTo?.id,
        xCoord: pendingCoords?.x,
        yCoord: pendingCoords?.y,
        videoTimestamp
      });
      if (pendingCoords) {
        trackAnnotation(assetVersionId, 'pin');
      }
    }
  };

  // Filter top-level comments
  const annotatedComments = allComments.filter(c => c.xCoord != null || c.videoTimestamp != null);
  const generalComments = allComments.filter(c => c.xCoord == null && c.videoTimestamp == null);

  const displayedComments = activeTab === 'all'
    ? allComments
    : activeTab === 'annotated'
      ? annotatedComments
      : generalComments;

  const countTotalComments = (items: any[]): number => {
    let count = items.length;
    items.forEach(c => {
      if (c.replies) count += countTotalComments(c.replies);
    });
    return count;
  };

  const handleReply = (comment: any) => {
    setReplyTo(comment);
    inputRef.current?.focus();
  };

  return (
    <section className="mt-6 sm:mt-8 mb-8 sm:mb-16 max-w-7xl mx-auto w-full px-4 lg:px-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-10">
        <h3 className="text-2xl font-semibold text-foreground tracking-tight flex items-center gap-3">
          <MessageSquare className="w-6 h-6 text-primary" />
          Discussion
          <Badge variant="secondary" className="rounded-full px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-muted-foreground font-semibold border-none">
            {countTotalComments(allComments)}
          </Badge>
        </h3>

        <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl w-fit self-center sm:self-auto shadow-inner">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setActiveTab('general')}
            className={cn(
              "h-9 rounded-xl px-4 text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2",
              activeTab === 'general'
                ? "bg-white dark:bg-slate-700 text-primary shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <MessageSquare className="w-3 h-3" />
            Comments
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setActiveTab('annotated')}
            className={cn(
              "h-9 rounded-xl px-4 text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2",
              activeTab === 'annotated'
                ? "bg-white dark:bg-slate-700 text-primary shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Pin className="w-3 h-3" />
            Annotations
            {annotatedComments.length > 0 && (
              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setActiveTab('all')}
            className={cn(
              "h-9 rounded-xl px-4 text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2",
              activeTab === 'all'
                ? "bg-white dark:bg-slate-700 text-primary shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Layers className="w-3 h-3" />
            All Feedback
          </Button>
        </div>
      </div>

      <div className="mb-12">
        {isLocked ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-8 sm:p-12 bg-slate-50 dark:bg-slate-900/50 rounded-3xl sm:rounded-[2.5rem] border border-dashed border-slate-200 dark:border-slate-800 text-center"
          >
            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6">
              <Clock className="h-8 w-8 text-slate-300 dark:text-slate-600" />
            </div>
            <h4 className="text-xl font-semibold text-foreground mb-2">Discussion Locked</h4>
            <p className="text-muted-foreground max-w-sm mx-auto">This asset has been approved and the discussion is now closed for this version.</p>
          </motion.div>
        ) : (!user && (!guestName || isIdentifying)) ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
              className="p-6 sm:p-10 bg-card rounded-3xl sm:rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.05)] text-center"
          >
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <User className="h-8 w-8 text-primary" />
            </div>
              <h4 className="text-xl font-semibold text-foreground mb-2">Join the conversation</h4>
              <p className="text-muted-foreground mb-8 max-w-sm mx-auto">Please enter your name to leave feedback and collaborate with the team.</p>
            <Button onClick={onIdentify} className="h-12 rounded-2xl px-8 font-semibold shadow-lg shadow-primary/20">
              Set My Name
            </Button>
          </motion.div>
        ) : (
              <div className="p-1 rounded-3xl sm:rounded-[2.5rem] bg-gradient-to-b from-slate-50 to-white dark:from-slate-800 dark:to-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden group">
              <div className="p-4 sm:p-6">
                <div className="flex items-center justify-between mb-4 px-2">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-xs font-semibold text-muted-foreground">
                      Posting as <span className="text-primary">{user?.name || guestName}</span>
                    </span>
                  </div>
                  {onIdentify && (
                    <Button
                      variant="ghost"
                      size="sm"
                        className="h-7 text-sm font-semibold uppercase tracking-tight text-muted-foreground hover:text-primary rounded-full px-3"
                      onClick={onIdentify}
                    >
                      Change Name
                    </Button>
                  )}
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <AnimatePresence>
                    {replyTo && (
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="flex items-center justify-between bg-primary/5 p-3 rounded-2xl border border-primary/10 ml-2 mb-2"
                      >
                        <div className="flex items-center gap-2 text-xs text-primary font-semibold">
                          <RotateCcw className="w-3.5 h-3.5" />
                          Replying to {replyTo.user ? replyTo.user.name : replyTo.guestName || 'Guest'}
                        </div>
                        <Button type="button" variant="ghost" size="icon" className="h-6 w-6 rounded-full hover:bg-primary/20" onClick={() => setReplyTo(null)}>
                          <X className="h-3.5 w-3.5" />
                        </Button>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="relative">
                    <MentionsInput
                      inputRef={inputRef}
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder={replyTo ? `Write a reply...` : "Type your feedback here..."}
                        className="w-full min-h-[80px] sm:min-h-[120px] rounded-2xl sm:rounded-3xl overflow-hidden bg-white/50 dark:bg-slate-800/80 shadow-inner"
                      style={commentMentionStyles}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSubmit();
                        }
                      }}
                    >
                      <Mention
                        trigger="@"
                        data={teamMembers}
                        style={commentMentionStyles.mentions__mention as React.CSSProperties}
                        appendSpaceOnAdd={true}
                        renderSuggestion={(
                          suggestion,
                          search,
                          highlightedDisplay,
                          index,
                          focused
                        ) => {
                          const userSuggestion = suggestion as UserMention;
                          return (
                            <div className={`user-suggestion ${focused ? 'focused' : ''} flex items-center p-2`}>
                              <Avatar className="w-6 h-6 mr-2">
                                <AvatarImage src={getFileUrl(userSuggestion.avatar || "")} />
                                <AvatarFallback>{userSuggestion.display?.[0] || '?'}</AvatarFallback>
                              </Avatar>
                              {highlightedDisplay}
                            </div>
                          );
                        }}
                      />
                    </MentionsInput>

                    <div className="absolute bottom-4 right-4 flex items-center gap-3">
                        <span className="text-sm font-semibold text-muted-foreground opacity-40 uppercase tracking-tighter sm:block hidden">Press Enter to send</span>
                      <Button
                        type="submit"
                        size="icon"
                        className="h-12 w-12 rounded-2xl shadow-xl shadow-primary/30 transition-all hover:scale-105 active:scale-95 group/send"
                        disabled={createCommentMutation.isPending || !newComment.trim()}
                      >
                        {createCommentMutation.isPending ? (
                          <Clock className="h-5 w-5 animate-spin" />
                        ) : (
                          <Send className="h-5 w-5 transition-transform group-hover/send:translate-x-0.5 group-hover/send:-translate-y-0.5" />
                        )}
                      </Button>
                    </div>
                  </div>
                </form>
            </div>
          </div>
        )}
      </div>

      {/* Comments Feed */}
      <div className="space-y-6 sm:space-y-12 pb-10 sm:pb-20">
        {loading ? (
          <div className="flex flex-col items-center gap-4 py-10 sm:py-20">
            <Clock className="h-10 w-10 animate-spin text-primary/20" />
            <p className="text-sm font-medium text-slate-400">Loading conversation...</p>
          </div>
        ) : displayedComments.length > 0 ? (
          displayedComments.map((comment) => {
            const pinnedComments = [...allComments]
              .filter((c: any) => c.xCoord != null && c.yCoord != null)
              .sort((a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime());

            const pinNumber = comment.xCoord != null && comment.yCoord != null
              ? pinnedComments.findIndex((c: any) => c.id === comment.id) + 1
              : undefined;

            return (
              <CommentItem
                key={comment.id}
                comment={comment}
                onReply={handleReply}
                pinNumber={pinNumber}
                teamMembers={teamMembers}
                guestName={guestName}
                onSeek={onSeek}
                isLocked={isLocked}
                isActive={activeCommentId === comment.id}
                activeCommentId={activeCommentId}
              />
            );
          })
        ) : (
              <div className="py-8 sm:py-24 text-center bg-card rounded-3xl sm:rounded-[2.5rem] border border-dashed border-slate-200 dark:border-slate-800">
                <div className="w-16 h-16 sm:w-24 sm:h-24 bg-slate-50 dark:bg-slate-900/50 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6">
                  <MessageSquare className="w-8 h-8 sm:w-10 sm:h-10 text-slate-200 dark:text-slate-800" />
            </div>
                <h4 className="text-lg sm:text-xl font-semibold text-foreground mb-1 sm:mb-2">No comments yet</h4>
                <p className="text-sm sm:text-base text-muted-foreground max-w-xs mx-auto px-4">Be the first to share your thoughts on this asset.</p>
          </div>
        )}
      </div>
    </section>
  );
}
