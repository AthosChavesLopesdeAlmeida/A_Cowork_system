// comments-section.tsx
'use client';

import { useMemo, useState, type KeyboardEvent } from 'react';
import { Button } from '@/components/ui/button';
import { TrashIcon } from '@/components/ui/icons';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/toast';
import { getErrorMessage } from '@/lib/client';
import { formatDateTime } from '@/lib/format';
import { useAddComment, useComments, useDeleteComment } from '@/lib/queries/comments';
import { Avatar } from '../avatar';
import { ErrorState } from '../query-state';

type Props = { taskId: string; canModerate: boolean; currentUserId: string };

export function CommentsSection({ taskId, canModerate, currentUserId }: Props) {
  const comments = useComments(taskId);
  const add = useAddComment(taskId);
  const remove = useDeleteComment(taskId);
  const toast = useToast();
  const [content, setContent] = useState('');

  const sorted = useMemo(
    () => [...(comments.data ?? [])].sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1)),
    [comments.data],
  );

  function submit() {
    const value = content.trim();
    if (!value) return;
    setContent('');
    add.mutate(value, {
      onError: (error) => {
        setContent(value); // devolve o texto para a pessoa não perder o que escreveu
        toast.error(getErrorMessage(error));
      },
    });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      submit();
    }
  }

  return (
    <section aria-labelledby="comments-title" className="space-y-4">
      <h3 id="comments-title" className="text-sm font-semibold">
        Comentários{comments.data ? ` (${comments.data.length})` : ''}
      </h3>

      {comments.isPending ? (
        <div className="space-y-3">
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
        </div>
      ) : comments.isError ? (
        <ErrorState error={comments.error} onRetry={() => comments.refetch()} />
      ) : sorted.length === 0 ? (
        <p className="text-sm text-neutral-500 dark:text-neutral-400">Nenhum comentário ainda.</p>
      ) : (
        <ul className="space-y-4">
          {sorted.map((comment) => {
            const pending = comment.id.startsWith('temp-');
            const canDelete = !pending && (canModerate || comment.authorId === currentUserId);
            return (
              <li key={comment.id} className={pending ? 'flex gap-3 opacity-60' : 'flex gap-3'}>
                <Avatar name={comment.authorName ?? '?'} className="h-8 w-8 text-xs" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-sm">
                    {comment.authorName ? (
                      <span className="font-medium">{comment.authorName}</span>
                    ) : (
                      <span className="text-neutral-500 italic">Usuário removido</span>
                    )}
                    <span className="text-xs text-neutral-500 dark:text-neutral-400">
                      {pending ? 'enviando...' : formatDateTime(comment.createdAt)}
                    </span>
                    {canDelete && (
                      <button
                        type="button"
                        aria-label="Excluir comentário"
                        onClick={() => remove.mutate(comment.id, { onError: (e) => toast.error(getErrorMessage(e)) })}
                        className="ml-auto grid h-7 w-7 place-items-center rounded-md text-neutral-400 transition hover:bg-red-50 hover:text-red-600 focus-visible:ring-4 focus-visible:ring-red-500/20 focus-visible:outline-none dark:hover:bg-red-950/40"
                      >
                        <TrashIcon className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <p className="mt-0.5 text-sm break-words whitespace-pre-wrap text-neutral-700 dark:text-neutral-300">
                    {comment.content}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div className="space-y-2">
        <Textarea
          aria-label="Novo comentário"
          placeholder="Escreva um comentário..."
          maxLength={2000}
          className="min-h-20"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          onKeyDown={handleKeyDown}
        />
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Ctrl + Enter para enviar</p>
          <Button size="sm" onClick={submit} disabled={!content.trim()}>
            Comentar
          </Button>
        </div>
      </div>
    </section>
  );
}