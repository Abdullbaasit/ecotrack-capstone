'use client';

import StationAnalysisPanel from './StationAnalysisPanel';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';
import {
  Bot,
  Leaf,
  LoaderCircle,
  RefreshCw,
  Send,
  Square,
  User,
  Trash2,
  WifiOff,
} from 'lucide-react';

type Message = {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  status?: 'streaming' | 'error' | 'stopped';
};

const suggestions = [
  'What is the air quality situation in Ikeja?',
  'Give me a water quality summary.',
  'Which station has the highest temperature?',
  'Show me the current environmental alerts.',
];

const INITIAL_MESSAGE: Message = {
  id: 1,
  role: 'assistant',
  content:
    'Hello! Welcome to EcoTrack Environmental Assistant. I can help you explore air quality, water quality, temperature readings, monitoring stations and environmental alerts. What would you like to know?',
};

export default function EnvironmentalAssistant() {
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [notice, setNotice] = useState('');
  const controllerRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);
  const bottomRef = useRef<HTMLDivElement>(null);
  const nextMessageId = useRef(2);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  useEffect(() => {
    return () => {
      requestIdRef.current += 1;
      controllerRef.current?.abort();
    };
  }, []);

  async function sendMessage(
    event?: FormEvent<HTMLFormElement>,
    suggestedQuestion?: string,
    retryMessageId?: number,
  ) {
    event?.preventDefault();
    if (isStreaming) return;

    const retrying = typeof retryMessageId === 'number';
    let question = suggestedQuestion ?? input;

    if (retrying) {
      const failedIndex = messages.findIndex(
        message => message.id === retryMessageId,
      );
      const previousUserMessage = messages
        .slice(0, failedIndex)
        .reverse()
        .find(message => message.role === 'user');

      if (!previousUserMessage) {
        setNotice('The original question could not be found. Please send it again.');
        return;
      }
      question = previousUserMessage.content;
    }

    question = question.trim();

    // Type this exact prefix in development to exercise the mid-stream failure path.
    const simulateMidStreamFailure =
      process.env.NODE_ENV !== 'production' &&
      question.startsWith('__test_stream_failure__ ');
    if (simulateMidStreamFailure) {
      question = question.slice('__test_stream_failure__ '.length).trim();
    }

    if (!question) {
      setNotice('Enter a question before sending.');
      return;
    }

    if (question.length > 1000) {
      setNotice('Your question must be 1,000 characters or fewer.');
      return;
    }

    setNotice('');
    let assistantId: number;

    if (retrying) {
      assistantId = retryMessageId!;
      setMessages(previous =>
        previous.map(message =>
          message.id === assistantId
            ? { ...message, content: '', status: 'streaming' }
            : message,
        ),
      );
    } else {
      const userId = nextMessageId.current++;
      assistantId = nextMessageId.current++;
      setMessages(previous => [
        ...previous,
        { id: userId, role: 'user', content: question },
        { id: assistantId, role: 'assistant', content: '', status: 'streaming' },
      ]);
      setInput('');
    }

    setIsStreaming(true);
    const requestId = ++requestIdRef.current;
    const controller = new AbortController();
    controllerRef.current = controller;
    let receivedContent = '';

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(simulateMidStreamFailure
            ? { 'x-ecotrack-test-failure': 'mid-stream' }
            : {}),
        },
        body: JSON.stringify({ question }),
        signal: controller.signal,
      });

      if (!response.ok) {
        let message = `EcoTrack could not process your request (HTTP ${response.status}).`;
        try {
          const payload: unknown = await response.json();
          if (
            payload &&
            typeof payload === 'object' &&
            'error' in payload &&
            typeof payload.error === 'string'
          ) {
            message = payload.error;
          }
        } catch {
          // Keep the HTTP fallback if the server didn't return a JSON body.
        }
        if (response.status === 429) {
          message = `${message} Please wait before trying again.`;
        }
        throw new Error(message);
      }

      if (!response.body) {
        throw new Error('The server returned an empty response. Please try again.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        receivedContent += decoder.decode(value, { stream: true });
        setMessages(previous =>
          previous.map(message =>
            message.id === assistantId
              ? { ...message, content: receivedContent }
              : message,
          ),
        );
      }

      receivedContent += decoder.decode();

      setMessages(previous =>
        previous.map(message =>
          message.id === assistantId
            ? {
                ...message,
                content: receivedContent || 'The assistant returned an empty response.',
                status: receivedContent ? undefined : 'error',
              }
            : message,
        ),
      );
    } catch (error) {
      const wasAborted = error instanceof Error && error.name === 'AbortError';

      setMessages(previous =>
        previous.map(message =>
          message.id === assistantId
            ? {
                ...message,
                status: wasAborted ? 'stopped' : 'error',
                content: wasAborted
                  ? message.content || 'Response stopped before any content arrived.'
                  : message.content
                    ? `${message.content}\n\nThe response was interrupted.`
                    : error instanceof Error
                      ? error.message
                      : 'A network error interrupted the request. Check your connection and try again.',
              }
            : message,
        ),
      );
    } finally {
      // Ignore stale requests after a clear/restart so they cannot reset a newer request.
      if (requestIdRef.current === requestId) {
        controllerRef.current = null;
        setIsStreaming(false);
      }
    }
  }

  function stopGeneration() {
    controllerRef.current?.abort();
  }

  function clearConversation() {
    requestIdRef.current += 1;
    controllerRef.current?.abort();
    controllerRef.current = null;
    setIsStreaming(false);
    setNotice('');
    setMessages([
      {
        id: nextMessageId.current++,
        role: 'assistant',
        content:
          'Conversation cleared. What environmental information would you like to explore?',
      },
    ]);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void sendMessage();
    }
  }

  return (
    <section className="flex h-[min(780px,calc(100dvh-150px))] min-h-[520px] w-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <header className="flex items-center justify-between gap-3 border-b border-slate-200 p-4 sm:p-5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="shrink-0 rounded-xl bg-emerald-100 p-3 text-emerald-800">
            <Leaf size={23} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="font-semibold text-slate-900">EcoTrack Assistant</h2>
            <p className="text-xs text-emerald-700">
              Simulated environmental responses
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={clearConversation}
          disabled={isStreaming}
          aria-label="Clear conversation"
          className="shrink-0 rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Trash2 size={19} />
        </button>
      </header>

      <div
        className="flex-1 space-y-5 overflow-y-auto p-3 sm:p-6"
        aria-live="polite"
        aria-relevant="additions text"
      >
        <StationAnalysisPanel />

        {messages.map(message => (
          <div
            key={message.id}
            className={`flex min-w-0 gap-2 sm:gap-3 ${
              message.role === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            {message.role === 'assistant' && (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-800 sm:h-9 sm:w-9">
                <Bot size={19} aria-hidden="true" />
              </div>
            )}

            <div
              className={`min-w-0 max-w-[88%] break-words rounded-2xl px-3 py-3 text-sm leading-7 sm:max-w-[85%] sm:px-4 ${
                message.role === 'user'
                  ? 'bg-emerald-800 text-white'
                  : message.status === 'error'
                    ? 'border border-red-200 bg-red-50 text-slate-700'
                    : 'border border-slate-200 bg-slate-50 text-slate-700'
              }`}
            >
              {message.role === 'assistant' && (
                <p className="mb-2 text-xs font-semibold text-emerald-800">
                  EcoTrack Assistant
                </p>
              )}

              {message.status === 'streaming' && !message.content ? (
                <div className="flex items-center gap-2 py-1 text-slate-500">
                  <LoaderCircle size={16} className="animate-spin" />
                  <span>Preparing your environmental summary…</span>
                </div>
              ) : (
                <p className="whitespace-pre-wrap">{message.content}</p>
              )}

              {message.status === 'streaming' && message.content && (
                <span className="ml-1 inline-block h-4 w-1 animate-pulse bg-emerald-600" />
              )}

              {message.status === 'error' && (
                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-red-200 pt-3">
                  <span className="flex items-center gap-1 text-xs text-red-700">
                    <WifiOff size={14} />
                    Response failed
                  </span>
                  <button
                    type="button"
                    onClick={() => void sendMessage(undefined, undefined, message.id)}
                    disabled={isStreaming}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-800 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <RefreshCw size={13} />
                    Retry
                  </button>
                </div>
              )}

              {message.status === 'stopped' && (
                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-3">
                  <span className="text-xs text-slate-500">Generation stopped.</span>
                  <button
                    type="button"
                    onClick={() => void sendMessage(undefined, undefined, message.id)}
                    disabled={isStreaming}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-white disabled:opacity-50"
                  >
                    <RefreshCw size={13} />
                    Retry response
                  </button>
                </div>
              )}
            </div>

            {message.role === 'user' && (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-700 sm:h-9 sm:w-9">
                <User size={19} aria-hidden="true" />
              </div>
            )}
          </div>
        ))}

        {!isStreaming && messages.length === 1 && (
          <div className="space-y-3 pt-2 sm:pt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Suggested questions
            </p>
            {suggestions.map(question => (
              <button
                key={question}
                type="button"
                onClick={() => void sendMessage(undefined, question)}
                className="block w-full rounded-xl border border-slate-200 p-3 text-left text-sm text-slate-700 transition hover:border-emerald-400 hover:bg-emerald-50"
              >
                {question}
              </button>
            ))}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <footer className="border-t border-slate-200 p-3 sm:p-4">
        <p className="mb-3 text-center text-xs text-slate-400">
          Demonstration assistant · Not live AI or sensor data
        </p>

        {notice && (
          <p role="alert" className="mb-2 text-xs text-red-600">
            {notice}
          </p>
        )}

        <form onSubmit={event => void sendMessage(event)} className="flex items-end gap-2">
          <div className="min-w-0 flex-1">
            <label htmlFor="ecotrack-question" className="sr-only">
              Ask EcoTrack a question
            </label>
            <textarea
              id="ecotrack-question"
              value={input}
              onChange={event => {
                setInput(event.target.value);
                if (notice) setNotice('');
              }}
              onKeyDown={handleKeyDown}
              placeholder="Ask about environmental conditions…"
              rows={2}
              maxLength={1000}
              disabled={isStreaming}
              className="w-full min-w-0 resize-none rounded-xl border border-slate-300 p-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 disabled:bg-slate-100"
            />
            <p className="mt-1 text-right text-[11px] text-slate-400">
              {input.length}/1000 · Enter to send, Shift+Enter for a new line
            </p>
          </div>

          {isStreaming ? (
            <button
              type="button"
              onClick={stopGeneration}
              aria-label="Stop response"
              className="shrink-0 rounded-xl bg-red-600 p-3 text-white hover:bg-red-700"
            >
              <Square size={19} />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim()}
              aria-label="Send message"
              className="shrink-0 rounded-xl bg-emerald-800 p-3 text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send size={19} />
            </button>
          )}
        </form>
      </footer>
    </section>
  );
}
