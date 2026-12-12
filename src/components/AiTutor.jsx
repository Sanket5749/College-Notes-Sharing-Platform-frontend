import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bot,
  ExternalLink,
  KeyRound,
  Loader2,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { apiClient } from '../services/api';
import { AI_PROVIDERS, getProvider } from '../constants/aiProviders';
import { useToast } from './Toast';

const STORAGE_KEY = 'edunotes_ai_settings';
const DEFAULT_PROVIDER = 'openrouter';

const loadSettings = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { provider: DEFAULT_PROVIDER, apiKey: '', model: '' };
    const parsed = JSON.parse(raw);
    if (parsed.provider !== DEFAULT_PROVIDER) {
      return { provider: DEFAULT_PROVIDER, apiKey: '', model: '' };
    }
    return {
      provider: DEFAULT_PROVIDER,
      apiKey: parsed.apiKey || '',
      model: typeof parsed.model === 'string' && parsed.model.endsWith(':free') ? parsed.model : '',
    };
  } catch {
    return { provider: DEFAULT_PROVIDER, apiKey: '', model: '' };
  }
};

const saveSettings = (settings) => {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      provider: settings.provider,
      apiKey: settings.apiKey,
      model: settings.model,
    })
  );
};

const formatReply = (text) =>
  text.split('\n').map((line, index) => (
    <p key={index} className={line.trim() ? 'mb-1 last:mb-0' : 'h-2'}>
      {line}
    </p>
  ));

export const AiTutor = ({ isOpen, onClose }) => {
  const { showToast } = useToast();
  const [settings, setSettings] = useState(loadSettings);
  const [models, setModels] = useState([]);
  const [loadingModels, setLoadingModels] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const listRef = useRef(null);

  const provider = useMemo(() => getProvider(settings.provider), [settings.provider]);

  useEffect(() => {
    if (isOpen) setSettings(loadSettings());
  }, [isOpen]);

  useEffect(() => {
    if (!listRef.current) return;
    listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, sending, isOpen]);

  if (!isOpen) return null;

  const updateSettings = (patch) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  };

  const fetchModels = async () => {
    const res = await apiClient.post('/ai/models', {
      provider: settings.provider,
      apiKey: settings.apiKey.trim(),
    });
    const nextModels = Array.isArray(res?.models) ? res.models : [];

    if (!nextModels.length) {
      throw new Error(`No models are available for this ${provider.name} API key.`);
    }

    const selectedModel = nextModels.some((item) => item.id === settings.model)
      ? settings.model
      : nextModels[0].id;

    setModels(nextModels);
    updateSettings({ model: selectedModel });
    return { models: nextModels, selectedModel };
  };

  const handleLoadModels = async () => {
    if (!settings.apiKey.trim()) {
      showToast(`Paste your ${provider.name} API key first.`, 'warning');
      return;
    }

    setLoadingModels(true);
    try {
      const { models: nextModels } = await fetchModels();
      showToast(`Loaded ${nextModels.length} ${provider.name} models.`, 'success');
    } catch (err) {
      setModels([]);
      showToast(err.message || 'Could not load models. Check your API key.', 'error');
    } finally {
      setLoadingModels(false);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || sending || loadingModels) return;

    if (!settings.apiKey.trim()) {
      showToast('Paste your API key to chat with the model.', 'warning');
      return;
    }

    setSending(true);

    try {
      const { selectedModel } = settings.model
        ? { selectedModel: settings.model }
        : await fetchModels();
      const nextMessages = [...messages, { role: 'user', content: text }];
      setMessages(nextMessages);
      setInput('');

      const res = await apiClient.post('/ai/chat', {
        provider: settings.provider,
        apiKey: settings.apiKey.trim(),
        model: selectedModel,
        messages: nextMessages,
      });

      setMessages((prev) => [...prev, { role: 'assistant', content: res.reply }]);
    } catch (err) {
      showToast(err.message || 'The model could not reply.', 'error');
    } finally {
      setSending(false);
    }
  };

  const clearChat = () => setMessages([]);

  const clearKey = () => {
    updateSettings({ apiKey: '', model: '' });
    setModels([]);
    showToast('API key removed from this device.', 'info');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <button
        className="absolute inset-0 bg-black/70 backdrop-blur-sm cursor-pointer"
        onClick={onClose}
        aria-label="Close Study AI"
      />

      <div className="relative w-full sm:max-w-3xl h-[92vh] sm:h-[min(820px,90vh)] glass-card rounded-t-3xl sm:rounded-2xl overflow-hidden flex flex-col shadow-2xl shadow-black/60">
        <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-white/[0.07] bg-white/[0.02]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
              <Sparkles size={18} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-100">Study AI</h2>
              <p className="text-[11px] text-slate-500">Use your own API key. Nothing is stored on the server.</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              className="p-2 rounded-xl text-slate-500 hover:text-slate-200 hover:bg-white/[0.07] cursor-pointer"
              onClick={clearChat}
              title="Clear chat"
            >
              <Trash2 size={16} />
            </button>
            <button
              className="p-2 rounded-xl text-slate-500 hover:text-slate-200 hover:bg-white/[0.07] cursor-pointer"
              onClick={onClose}
              title="Close"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="px-4 sm:px-5 py-4 border-b border-white/[0.06] space-y-3 overflow-y-auto max-h-[40vh] sm:max-h-[45vh] shrink-0">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-2">Provider</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {AI_PROVIDERS.map((item) => {
                const active = item.id === settings.provider;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      updateSettings({ provider: item.id, model: '' });
                      setModels([]);
                    }}
                    className={`rounded-xl px-3 py-2 text-left border transition-all cursor-pointer ${
                      active
                        ? 'border-indigo-500/70 bg-indigo-500/15 text-slate-100'
                        : 'border-white/[0.08] bg-white/[0.03] text-slate-400 hover:border-white/20'
                    }`}
                  >
                    <span className="block text-xs font-semibold">{item.name}</span>
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-500 mt-2">{provider.blurb}</p>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Paste your {provider.name} API key
              </label>
              <a
                href={provider.keyUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-300 bg-cyan-400/10 border border-cyan-400/20 rounded-lg px-2 py-1 hover:bg-cyan-400/20"
              >
                {provider.keyLabel}
                <ExternalLink size={11} />
              </a>
            </div>
            <div className="relative">
              <KeyRound size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type={showKey ? 'text' : 'password'}
                value={settings.apiKey}
                onChange={(e) => updateSettings({ apiKey: e.target.value })}
                placeholder={provider.keyPlaceholder}
                className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl pl-9 pr-16 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500/60"
                autoComplete="off"
              />
              <button
                type="button"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[11px] text-slate-400 hover:text-slate-200 cursor-pointer"
                onClick={() => setShowKey((prev) => !prev)}
              >
                {showKey ? 'Hide' : 'Show'}
              </button>
            </div>
            <button
              type="button"
              onClick={handleLoadModels}
              disabled={loadingModels}
              className="mt-2 w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-white btn-glow cursor-pointer disabled:opacity-60"
            >
              {loadingModels ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
              Load models for this key
            </button>
            <div className="flex items-center justify-between mt-1.5">
              <a
                href={provider.docsUrl}
                target="_blank"
                rel="noreferrer"
                className="text-[11px] text-slate-500 hover:text-slate-300 inline-flex items-center gap-1"
              >
                {provider.name} docs
                <ExternalLink size={10} />
              </a>
              {settings.apiKey && (
                <button
                  type="button"
                  onClick={clearKey}
                  className="text-[11px] text-slate-500 hover:text-rose-300 cursor-pointer"
                >
                  Remove saved key
                </button>
              )}
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1.5 block">
              Model
            </label>
            <p className="text-[11px] text-slate-500 mb-1.5">
              Only models marked free are available.
            </p>
            <select
              value={settings.model}
              onChange={(e) => updateSettings({ model: e.target.value })}
              className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-indigo-500/60"
            >
              <option value="">
                {models.length ? 'Select a model' : 'Paste your key, then load models'}
              </option>
              {models.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div ref={listRef} className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-5 py-4 space-y-3">
          {messages.length === 0 && (
            <div className="h-full min-h-[180px] flex flex-col items-center justify-center text-center px-6">
              <Bot size={28} className="text-indigo-400 mb-2" />
              <p className="text-sm font-semibold text-slate-200">Ask anything about your subjects</p>
              <p className="text-xs text-slate-500 mt-1 max-w-sm">
                Paste your OpenRouter API key, choose a free model, then ask a question. Free model
                availability and rate limits are set by OpenRouter.
              </p>
            </div>
          )}

          {messages.map((message, index) => (
            <div
              key={`${message.role}-${index}`}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                  message.role === 'user'
                    ? 'bg-indigo-600 text-white rounded-br-md'
                    : 'bg-white/[0.06] border border-white/[0.08] text-slate-200 rounded-bl-md'
                }`}
              >
                {formatReply(message.content)}
              </div>
            </div>
          ))}

          {sending && (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-md bg-white/[0.06] border border-white/[0.08] px-3.5 py-2.5 text-xs text-slate-400">
                <Loader2 size={14} className="animate-spin" />
                Thinking...
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleSend} className="shrink-0 p-3 sm:p-4 border-t border-white/[0.07] bg-[#070D1A]/80">
          <div className="flex items-end gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend(e);
                }
              }}
              rows={1}
              placeholder="Ask a question... (Enter to send)"
              className="flex-1 resize-none bg-white/[0.04] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500/60 max-h-32"
            />
            <button
              type="submit"
              disabled={sending || loadingModels || !input.trim()}
              className="h-11 w-11 rounded-xl btn-glow text-white flex items-center justify-center cursor-pointer disabled:opacity-50"
            >
              <Send size={16} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
