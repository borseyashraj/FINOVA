import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Send,
  Mic,
  MicOff,
  Square,
  Sparkles,
  Check,
  X,
  Loader2,
  Lightbulb,
  AlertTriangle,
} from 'lucide-react';
import { useApp } from '@/store/AppContext';
import { useUi } from '@/lib/uiStore';
import { useVoice } from '@/lib/useVoice';
import { parseTransaction, askInsight, type ParsedTx } from '@/lib/aiClient';
import { buildInsightContext } from '@/lib/insights';
import { formatINR, todayISO, nowTime, type Transaction } from '@/lib/accounting';
import { speechLang, langName } from '@/lib/i18n';
import { useToast } from '@/components/Toast';

interface Message {
  id: number;
  role: 'user' | 'assistant';
  text: string;
  preview?: ParsedTx;
}

const insightSuggestions: Record<string, string[]> = {
  English: [
    'Who has not paid me?',
    'How much did I earn this month?',
    'What were my biggest expenses?',
    'How much cash do I have available?',
  ],
  'हिंदी': [
    'किसका पैसा बाकी है?',
    'इस महीने मैंने कितना कमाया?',
    'मेरे सबसे बड़े खर्च क्या थे?',
    'मेरे पास कितना नगद है?',
  ],
  'मराठी': [
    'कोणाचे पैसे बाकी आहेत?',
    'या महिन्यात मी किती कमावले?',
    'माझे सर्वात मोठे खर्च काय होते?',
    'माझ्याकडे किती रोख आहे?',
  ],
};

const categoryLabels: Record<string, Record<string, string>> = {
  English: {},
  'हिंदी': {
    Sales: 'बिक्री',
    'Service Income': 'सेवा आमदनी',
    'Other Income': 'अन्य आमदनी',
    'Payment Received': 'भुगतान प्राप्त',
    Purchase: 'खरीद',
    Rent: 'किराया',
    Salaries: 'वेतन',
    Transport: 'परिवहन',
    Utilities: 'बिजली-पानी',
    Marketing: 'विज्ञापन',
    Supplies: 'सामग्री',
    'Other Expense': 'अन्य खर्च',
    'Supplier Payment': 'सप्लायर भुगतान',
  },
  'मराठी': {
    Sales: 'विक्री',
    'Service Income': 'सेवा उत्पन्न',
    'Other Income': 'इतर उत्पन्न',
    'Payment Received': 'पेमेंट प्राप्त',
    Purchase: 'खरेदी',
    Rent: 'भाडे',
    Salaries: 'पगार',
    Transport: 'वाहतूक',
    Utilities: 'बिले',
    Marketing: 'जाहिरात',
    Supplies: 'सामुग्री',
    'Other Expense': 'इतर खर्च',
    'Supplier Payment': 'पुरवठादार पेमेंट',
  },
};

const modeLabels: Record<string, Record<string, string>> = {
  English: { cash: 'Cash', upi: 'UPI', bank: 'Bank', credit: 'Credit' },
  'हिंदी': { cash: 'नगद', upi: 'UPI', bank: 'बैंक', credit: 'उधार' },
  'मराठी': { cash: 'रोख', upi: 'UPI', bank: 'बँक', credit: 'उधार' },
};

export default function Accountant() {
  const { transactions, customers, suppliers, settings, addTransaction } = useApp();
  const { lang, t } = useUi();
  const { toast } = useToast();

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [savedTxIds, setSavedTxIds] = useState<Set<number>>(new Set());
  const [saving, setSaving] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastSubmittedRef = useRef<string>('');
  const msgId = useRef(1);

  const insightContext = useMemo(
    () =>
      buildInsightContext(lang, transactions, customers, suppliers, settings.openingBalance),
    [lang, transactions, customers, suppliers, settings.openingBalance],
  );

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length > 0) return prev;
      return [
        {
          id: 0,
          role: 'assistant',
          text: t('ai.greeting'),
        },
      ];
    });
  }, [t]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, thinking]);

  const submitToAi = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || thinking) return;

    // Guard against the same sentence being submitted twice (double-tap,
    // or the voice hook firing the final transcript again).
    if (lastSubmittedRef.current === trimmed) return;
    lastSubmittedRef.current = trimmed;

    setMessages((prev) => [...prev, { id: msgId.current++, role: 'user', text: trimmed }]);
    setThinking(true);

    try {
      const parsed = await parseTransaction(trimmed, langName[lang]);

      if (parsed.amount == null) {
        setMessages((prev) => [
          ...prev,
          {
            id: msgId.current++,
            role: 'assistant',
            text: parsed.needs_clarification || t('ai.noAmount'),
          },
        ]);
      } else if (parsed.type == null) {
        setMessages((prev) => [
          ...prev,
          {
            id: msgId.current++,
            role: 'assistant',
            text:
              parsed.needs_clarification ||
              (lang === 'English'
                ? `I found ${formatINR(parsed.amount)} — but was this money coming in (income) or going out (expense)?`
                : parsed.needs_clarification),
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          { id: msgId.current++, role: 'assistant', text: t('ai.previewTitle'), preview: parsed },
        ]);
      }
    } catch (err) {
      const msg =
        err instanceof Error && err.message === 'auth'
          ? t('ai.networkError')
          : err instanceof Error && /Gemini error 4[0-9][0-9]/.test(err.message)
            ? t('ai.networkError')
            : t('ai.networkError');
      setMessages((prev) => [
        ...prev,
        { id: msgId.current++, role: 'assistant', text: msg },
      ]);
    } finally {
      setThinking(false);
      // Allow a different sentence to be submitted next.
      setTimeout(() => {
        lastSubmittedRef.current = '';
      }, 800);
    }
  };

  const voice = useVoice(speechLang[lang], (finalText) => {
    // Fire once per finalised phrase; the duplicate guard inside
    // submitToAi keeps accidental double-fires harmless.
    submitToAi(finalText);
  });

  const confirmPreview = async (msgId_: number, preview: ParsedTx) => {
    if (saving) return;
    setSaving(true);
    const err = await addTransaction({
      tx_date: preview.tx_date || todayISO(),
      tx_time: nowTime(),
      description: preview.description || preview.party_name || (preview.type === 'income' ? 'Income entry' : 'Expense entry'),
      category: preview.category,
      type: preview.type as 'income' | 'expense',
      payment_mode: preview.payment_mode ?? 'cash',
      amount: preview.amount as number,
      party_name: preview.party_name || '',
      party_id: null,
    });
    setSaving(false);
    if (err) {
      toast(err, 'error');
      return;
    }
    setSavedTxIds((prev) => new Set(prev).add(msgId_));
    setMessages((prev) => [
      ...prev,
      { id: msgId.current++, role: 'assistant', text: t('ai.saved') },
    ]);
    toast(t('ai.saved'));
  };

  const cancelPreview = (msgId_: number) => {
    setSavedTxIds((prev) => new Set(prev).add(msgId_));
    setMessages((prev) => [
      ...prev,
      { id: msgId.current++, role: 'assistant', text: t('ai.cancelled') },
    ]);
  };

  const micErrored = voice.error !== null;
  const suggestions = insightSuggestions[lang] ?? insightSuggestions.English;
  const catLabel = (c: string) => categoryLabels[lang]?.[c] ?? c;
  const modeLabel = (m: string) => modeLabels[lang]?.[m] ?? m;

  const previewRow = (label: string, value: React.ReactNode) => (
    <div className="flex items-start justify-between gap-3 py-1.5">
      <span className="text-xs font-medium text-navy-400 shrink-0">{label}</span>
      <span className="text-sm font-semibold text-navy-900 text-right">{value}</span>
    </div>
  );

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto flex flex-col h-[calc(100dvh-4rem-4rem)] lg:h-[calc(100dvh-4rem)]">
      <div className="card flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-navy-100 bg-gradient-to-r from-navy-50 to-white">
          <div className="w-10 h-10 rounded-full bg-navy-900 flex items-center justify-center shrink-0">
            <Sparkles size={18} className="text-accent-400" />
          </div>
          <div className="min-w-0">
            <h2 className="font-bold text-navy-900 truncate">{t('ai.title')}</h2>
            <p className="text-xs text-navy-400 truncate">{t('ai.subtitle')}</p>
          </div>
          <span className="ml-auto flex items-center gap-1.5 text-[11px] font-medium text-navy-400 bg-navy-50 px-2.5 py-1 rounded-full shrink-0">
            <Mic size={12} />
            {speechLang[lang]}
          </span>
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-4">
          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-navy-900 text-white rounded-br-md'
                    : 'bg-navy-50 text-navy-800 rounded-bl-md'
                } ${m.preview ? 'w-full max-w-md' : ''}`}
              >
                {m.text}
                {m.preview && !savedTxIds.has(m.id) && (
                  <div className="mt-3 rounded-xl border border-navy-100 bg-white p-3">
                    {previewRow(t('tx.amount'), formatINR(m.preview.amount as number))}
                    {previewRow(
                      t('tx.income') === 'Income' ? 'Type' : 'प्रकार',
                      <span className={m.preview.type === 'income' ? 'text-accent-600' : 'text-red-500'}>
                        {m.preview.type === 'income' ? t('tx.income') : t('tx.expense')}
                      </span>,
                    )}
                    {previewRow(t('tx.category'), catLabel(m.preview.category))}
                    {previewRow(
                      t('tx.mode'),
                      modeLabel(m.preview.payment_mode ?? 'cash') +
                        (m.preview.payment_mode === 'credit' ? ' ⚠' : ''),
                    )}
                    {m.preview.party_name && previewRow(t('cust.name'), m.preview.party_name)}
                    {m.preview.description &&
                      previewRow(t('tx.desc'), m.preview.description)}
                    {previewRow(t('tx.date'), m.preview.tx_date || todayISO())}
                    <div className="flex gap-2 mt-3">
                      <button
                        onClick={() => confirmPreview(m.id, m.preview!)}
                        disabled={saving}
                        className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-accent-600 hover:bg-accent-700 text-white font-semibold py-2 text-xs transition-colors disabled:opacity-60"
                      >
                        {saving ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <Check size={14} />
                        )}
                        {t('ai.previewConfirm')}
                      </button>
                      <button
                        onClick={() => cancelPreview(m.id)}
                        className="flex-1 flex items-center justify-center gap-1.5 rounded-lg border border-navy-200 text-navy-600 font-semibold py-2 text-xs hover:bg-navy-50 transition-colors"
                      >
                        <X size={14} />
                        {t('ai.previewCancel')}
                      </button>
                    </div>
                  </div>
                )}
                {m.preview && savedTxIds.has(m.id) && (
                  <p className="mt-2 text-xs text-accent-700 font-semibold">
                    {t('common.saved')}
                  </p>
                )}
              </div>
            </div>
          ))}
          {thinking && (
            <div className="flex justify-start">
              <div className="bg-navy-50 text-navy-500 rounded-2xl rounded-bl-md px-4 py-3 text-sm flex items-center gap-2">
                <Loader2 size={15} className="animate-spin" />
                {t('ai.thinking')}
              </div>
            </div>
          )}
        </div>

        {/* Live transcript banner */}
        {voice.listening && (
          <div className="px-4 sm:px-6 pb-2">
            <div className="rounded-xl bg-accent-50 border border-accent-100 px-4 py-3">
              <p className="flex items-center gap-2 text-xs font-semibold text-accent-700">
                <span className="relative flex w-2.5 h-2.5">
                  <span className="absolute inline-flex w-full h-full rounded-full bg-accent-400 opacity-75 animate-pulse-ring" />
                  <span className="relative inline-flex w-2.5 h-2.5 rounded-full bg-accent-500" />
                </span>
                {t('ai.listening')}
              </p>
              {voice.transcript && (
                <p className="mt-1.5 text-sm text-navy-800">{voice.transcript}</p>
              )}
            </div>
          </div>
        )}

        {micErrored && (
          <div className="px-4 sm:px-6 pb-2">
            <div className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-100 px-4 py-3 text-xs text-amber-700">
              <AlertTriangle size={15} className="shrink-0 mt-0.5" />
              {voice.error === 'denied'
                ? t('ai.micDenied')
                : voice.error === 'unsupported'
                  ? t('ai.micUnsupported')
                  : t('ai.micError')}
              <button onClick={voice.clearError} className="ml-auto shrink-0 font-semibold underline">
                {t('common.close')}
              </button>
            </div>
          </div>
        )}

        {/* Insight suggestions */}
        {messages.length <= 1 && (
          <div className="px-4 sm:px-6 pb-3">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-navy-400 mb-2">
              <Lightbulb size={12} /> {t('ai.askExamples')}
            </p>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((ex) => (
                <button
                  key={ex}
                  onClick={() => submitToAi(ex)}
                  className="text-xs font-medium text-navy-600 bg-navy-50 hover:bg-accent-50 hover:text-accent-700 border border-navy-100 rounded-full px-3 py-1.5 transition-colors"
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setInput('');
            voice.stop();
            voice.resetTranscript();
            submitToAi(input || voice.transcript);
          }}
          className="flex items-center gap-2 p-3 sm:p-4 border-t border-navy-100"
        >
          {voice.supported ? (
            voice.listening ? (
              <button
                type="button"
                onClick={() => voice.stop()}
                className="w-11 h-11 shrink-0 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center transition-colors"
                aria-label={t('ai.stopListening')}
                title={t('ai.stopListening')}
              >
                <Square size={17} />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => voice.start()}
                className="w-11 h-11 shrink-0 rounded-full bg-navy-900 hover:bg-navy-800 text-white flex items-center justify-center transition-colors"
                aria-label={t('ai.startListening')}
                title={t('ai.startListening')}
              >
                <Mic size={19} />
              </button>
            )
          ) : (
            <span
              className="w-11 h-11 shrink-0 rounded-full bg-navy-50 text-navy-300 flex items-center justify-center"
              title={t('ai.micUnsupported')}
            >
              <MicOff size={19} />
            </span>
          )}
          <input
            value={voice.listening ? voice.transcript : input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t('ai.inputPlaceholder')}
            className="flex-1 rounded-xl border border-navy-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent transition-all"
          />
          <button
            type="submit"
            disabled={thinking || (!input.trim() && !voice.transcript.trim())}
            className="w-11 h-11 shrink-0 rounded-full bg-accent-600 hover:bg-accent-700 disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center justify-center transition-all"
            aria-label={t('common.confirm')}
          >
            <Send size={18} />
          </button>
        </form>
      </div>
      <p className="text-center text-[11px] text-navy-300 mt-2">
        {transactions.length} {t('rep.transactions')} · {langName[lang]}
      </p>
    </div>
  );
}
