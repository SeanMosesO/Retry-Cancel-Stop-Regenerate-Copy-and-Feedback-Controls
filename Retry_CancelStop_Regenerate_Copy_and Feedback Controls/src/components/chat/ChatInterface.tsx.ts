'use client';

import React, { useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { MessageBubble, FeedbackRating } from './MessageBubble';

export function ChatInterface() {
  const {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    status,
    error,
    stop,
    reload,
  } = useChat({
    api: '/api/chat',
  });

  // Client-side state for assistant message ratings keyed by message ID
  const [feedbackMap, setFeedbackMap] = useState<Record<string, FeedbackRating>>({});

  const isStreaming = status === 'submitted' || status === 'streaming';

  const handleFeedback = (messageId: string, rating: FeedbackRating) => {
    setFeedbackMap((prev) => ({
      ...prev,
      // Toggle off if the same rating is clicked again
      [messageId]: prev[messageId] === rating ? null : rating,
    }));
  };

  // Identify the last assistant message so Regenerate only appears where appropriate
  const lastAssistantMessageId = [...messages]
    .reverse()
    .find((m) => m.role === 'assistant')?.id;

  return (
    <div className="flex flex-col h-full max-w-3xl mx-auto p-4 gap-4">
      {/* Message List */}
      <div
        className="flex-1 overflow-y-auto space-y-4 pr-1"
        role="log"
        aria-live="polite"
        aria-label="Clinical conversation history"
      >
        {messages.map((message) => {
          // Narrow role strictly to 'user' | 'assistant' for component props
          if (message.role !== 'user' && message.role !== 'assistant') return null;

          const isLastAssistant =
            message.role === 'assistant' && message.id === lastAssistantMessageId;

          return (
            <MessageBubble
              key={message.id}
              id={message.id}
              content={message.content}
              messageType={message.role}
              isLastAssistantMessage={isLastAssistant}
              isStreaming={isStreaming}
              feedback={feedbackMap[message.id] ?? null}
              onRegenerate={() => reload()}
              onFeedback={(rating) => handleFeedback(message.id, rating)}
            />
          );
        })}
      </div>

      {/* Error Banner with Retry Control */}
      {error && (
        <div
          role="alert"
          className="flex items-center justify-between p-3 rounded-lg border border-red-300 bg-red-50 text-red-900 text-sm"
        >
          <span>
            Connection interrupted or model error occurred while generating clinical guidance.
          </span>
          <button
            type="button"
            onClick={() => reload()}
            className="ml-4 px-3 py-1.5 rounded-md bg-red-700 text-white font-medium hover:bg-red-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2"
          >
            Retry
          </button>
        </div>
      )}

      {/* Composer & Cancel / Stop Control */}
      <form onSubmit={handleSubmit} className="flex items-center gap-2 pt-2 border-t border-slate-200">
        <input
          type="text"
          value={input}
          onChange={handleInputChange}
          placeholder="Ask a clinical question..."
          disabled={isStreaming}
          aria-label="Clinical prompt input"
          className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:bg-slate-100"
        />

        {isStreaming ? (
          <button
            type="button"
            onClick={() => stop()}
            aria-label="Cancel or stop generating response"
            className="px-4 py-2 rounded-lg bg-amber-600 text-white text-sm font-medium hover:bg-amber-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2"
          >
            Stop
          </button>
        ) : (
          <button
            type="submit"
            disabled={!input.trim()}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            Send
          </button>
        )}
      </form>
    </div>
  );
}