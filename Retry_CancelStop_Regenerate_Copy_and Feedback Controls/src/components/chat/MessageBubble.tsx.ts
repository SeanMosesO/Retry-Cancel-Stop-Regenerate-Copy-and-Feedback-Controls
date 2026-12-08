'use client';

import React, { useState } from 'react';

export type MessageType = 'user' | 'assistant';
export type FeedbackRating = 'up' | 'down' | null;

export interface MessageBubbleProps {
  id: string;
  content: string;
  messageType: MessageType;
  isLastAssistantMessage: boolean;
  isStreaming: boolean;
  feedback: FeedbackRating;
  onRegenerate: () => void;
  onFeedback: (rating: FeedbackRating) => void;
}

export function MessageBubble({
  content,
  messageType,
  isLastAssistantMessage,
  isStreaming,
  feedback,
  onRegenerate,
  onFeedback,
}: MessageBubbleProps) {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');

  const isUser = messageType === 'user';

  const handleCopy = async () => {
    try {
      if (!navigator?.clipboard?.writeText) {
        throw new Error('Clipboard API unavailable');
      }
      await navigator.clipboard.writeText(content);
      setCopyStatus('copied');
      setTimeout(() => setCopyStatus('idle'), 2000);
    } catch {
      setCopyStatus('error');
      setTimeout(() => setCopyStatus('idle'), 2500);
    }
  };

  return (
    <article
      aria-label={isUser ? 'User message' : 'Assistant message'}
      className={`flex flex-col max-w-[85%] rounded-xl px-4 py-3 ${
        isUser
          ? 'self-end ml-auto bg-blue-600 text-white'
          : 'self-start mr-auto bg-slate-100 text-slate-900 border border-slate-200'
      }`}
    >
      {/* Message Body */}
      <div className="whitespace-pre-wrap text-sm leading-relaxed">{content}</div>

      {/* Action Control Bar */}
      <div
        role="toolbar"
        aria-label="Message actions"
        className={`flex items-center gap-2 mt-2 pt-2 border-t text-xs ${
          isUser ? 'border-blue-500/40 text-blue-100' : 'border-slate-200 text-slate-600'
        }`}
      >
        {/* 1. Copy Control (Available on both user and assistant messages) */}
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy message text"
          className={`px-2 py-1 rounded font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 ${
            isUser
              ? 'hover:bg-blue-700 focus-visible:ring-white'
              : 'hover:bg-slate-200 focus-visible:ring-blue-600'
          }`}
        >
          {copyStatus === 'copied'
            ? 'Copied'
            : copyStatus === 'error'
            ? 'Copy failed'
            : 'Copy'}
        </button>

        {/* Assistant-Only Controls */}
        {messageType === 'assistant' && (
          <>
            {/* 2. Regenerate Control (Latest assistant message when stream is idle) */}
            {isLastAssistantMessage && (
              <button
                type="button"
                onClick={onRegenerate}
                disabled={isStreaming}
                aria-label="Regenerate response"
                className="px-2 py-1 rounded font-medium hover:bg-slate-200 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1"
              >
                Regenerate
              </button>
            )}

            {/* 3. Feedback Controls (Thumbs Up / Thumbs Down) */}
            <div className="flex items-center gap-1 ml-auto" role="group" aria-label="Rate response">
              <button
                type="button"
                onClick={() => onFeedback('up')}
                aria-pressed={feedback === 'up'}
                aria-label="Thumbs up"
                className={`px-2 py-1 rounded font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 ${
                  feedback === 'up'
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'hover:bg-slate-200'
                }`}
              >
                👍
              </button>
              <button
                type="button"
                onClick={() => onFeedback('down')}
                aria-pressed={feedback === 'down'}
                aria-label="Thumbs down"
                className={`px-2 py-1 rounded font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 ${
                  feedback === 'down'
                    ? 'bg-rose-100 text-rose-800 border border-rose-300'
                    : 'hover:bg-slate-200'
                }`}
              >
                👎
              </button>
            </div>
          </>
        )}
      </div>
    </article>
  );
}