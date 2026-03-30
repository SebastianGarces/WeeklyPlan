"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { addCommentAction, deleteCommentAction } from "@/actions/comments";

interface Comment {
  id: string;
  content: string;
  createdAt: string | Date;
  author: { id: string; name: string };
}

interface PlanCommentsProps {
  weeklyPlanId: string;
  comments: Comment[];
  currentUserId: string;
  currentUserName?: string;
  canComment: boolean;
}

export function PlanComments({
  weeklyPlanId,
  comments: initialComments,
  currentUserId,
  currentUserName,
  canComment,
}: PlanCommentsProps) {
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    if (!content.trim()) return;
    setSubmitting(true);
    try {
      const newComment = await addCommentAction({ weeklyPlanId, content: content.trim() });
      setComments((prev) => [...prev, {
        id: newComment.id,
        content: newComment.content,
        createdAt: newComment.createdAt,
        author: newComment.author ?? { id: currentUserId, name: currentUserName || "You" },
      }]);
      setContent("");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(commentId: string) {
    const prev = comments;
    setComments((c) => c.filter((item) => item.id !== commentId));
    try {
      await deleteCommentAction(commentId);
    } catch {
      setComments(prev);
    }
  }

  function formatTimestamp(date: string | Date): string {
    const d = new Date(date);
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  }

  return (
    <div>
      {comments.length === 0 && (
        <p className="mb-4 text-sm text-text-muted">No comments yet.</p>
      )}

      {comments.length > 0 && (
        <div className="mb-4 space-y-3">
          {comments.map((comment) => (
            <div
              key={comment.id}
              className="flex gap-3 rounded-lg border border-border-default bg-bg-primary p-3"
            >
              <Avatar name={comment.author.name} size="sm" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-text-primary">
                      {comment.author.name}
                    </span>
                    <span className="text-xs text-text-muted">
                      {formatTimestamp(comment.createdAt)}
                    </span>
                  </div>
                  {comment.author.id === currentUserId && (
                    <button
                      aria-label="Delete comment"
                      onClick={() => handleDelete(comment.id)}
                      className="rounded p-1 text-text-muted hover:bg-status-carry-bg hover:text-status-carry transition-colors"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
                <p className="mt-1 text-sm text-text-secondary">
                  {comment.content}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {canComment && (
        <div className="space-y-2">
          <Textarea
            placeholder="Add a comment..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="min-h-[60px]"
          />
          <div className="flex justify-end">
            <Button
              onClick={handleSubmit}
              disabled={!content.trim() || submitting}
              size="sm"
            >
              {submitting ? "Posting..." : "Post Comment"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
