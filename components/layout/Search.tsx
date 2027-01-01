// components/layout/Search.tsx
'use client';
import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Clock, SearchIcon, Sparkles, X } from 'lucide-react';
import { useAppSelector } from '@/store/hooks';

const MAX_RECENT = 5;
type Suggestion = { text: string; source: 'recent' | 'product' | 'brand' };
type ProductSuggestionState = {
    query: string;
    status: 'loading' | 'success' | 'error';
    searches: string[];
    brands: string[];
};
type SearchHistoryResponse = { history: string[]; persistent: boolean };

const EMPTY: string[] = [];

function isStringArray(value: unknown): value is string[] {
    return Array.isArray(value) && value.every((item): item is string => typeof item === 'string');
}

function isSearchHistoryResponse(value: unknown): value is SearchHistoryResponse {
    return (
        typeof value === 'object' &&
        value !== null &&
        'history' in value &&
        isStringArray(value.history) &&
        'persistent' in value &&
        typeof value.persistent === 'boolean'
    );
}

function Highlight({ text, query }: { text: string; query: string }) {
    const at = query ? text.toLowerCase().indexOf(query) : -1;
    if (at < 0) return <>{text}</>;
    return (
        <>
            {text.slice(0, at)}
            <mark className="bg-transparent font-bold text-primary">{text.slice(at, at + query.length)}</mark>
            {text.slice(at + query.length)}
        </>
    );
}

const headingClass =
    'sticky top-0 z-10 bg-surface px-4 pb-2 pt-3 text-xs font-semibold uppercase tracking-[0.18em] text-muted';

export default function Search() {
    const router = useRouter();
    const userId = useAppSelector((state) => state.user.userInfo?.user_id ?? null);
    const listId = useId();
    const rootRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const [value, setValue] = useState('');
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(-1);
    const [suggestionState, setSuggestionState] = useState<ProductSuggestionState | null>(null);
    const [recent, setRecent] = useState<string[]>([]);
    const [historyOwnerId, setHistoryOwnerId] = useState<number | null>(null);
    const [historyStatus, setHistoryStatus] = useState<'loading' | 'ready' | 'anonymous' | 'error'>('loading');
    const [historyPersistent, setHistoryPersistent] = useState<boolean | null>(null);
    const [historyError, setHistoryError] = useState(false);
    const historyRevision = useRef(0);

    useEffect(() => {
        const controller = new AbortController();
        const revision = historyRevision.current;

        void (async () => {
            try {
                const response = await fetch('/api/search/history', { signal: controller.signal });
                if (!response.ok) throw new Error(`Search history failed with status ${response.status}`);

                const result: unknown = await response.json();
                if (!isSearchHistoryResponse(result)) throw new Error('Search history returned an invalid response');
                if (controller.signal.aborted) return;
                if (result.persistent && userId === null) {
                    setRecent([]);
                    setHistoryOwnerId(null);
                    setHistoryPersistent(false);
                    setHistoryStatus('anonymous');
                    return;
                }
                if (historyRevision.current !== revision) return;
                setRecent(result.history.slice(0, MAX_RECENT));
                setHistoryOwnerId(result.persistent ? userId : null);
                setHistoryPersistent(result.persistent);
                setHistoryStatus(result.persistent ? 'ready' : 'anonymous');
            } catch (error) {
                if (controller.signal.aborted) return;
                console.error('Unable to load search history:', error);
                setHistoryStatus('error');
            }
        })();

        return () => controller.abort();
    }, [userId]);

    const q = value.trim().toLowerCase();
    const currentState = suggestionState?.query === q ? suggestionState : null;
    const catalogSearches = currentState?.status === 'success' ? currentState.searches : EMPTY;
    const brandTerms = currentState?.status === 'success' ? currentState.brands : EMPTY;
    const loading = q.length !== 1 && (currentState === null || currentState.status === 'loading');
    const failed = currentState?.status === 'error';

    const userHistory = historyOwnerId === userId ? recent : EMPTY;
    const recents = userHistory.filter((s) => !q || s.toLowerCase().includes(q));
    const seen = new Set(recents.map((s) => s.toLowerCase()));
    const products =
        !q && userHistory.length > 0
            ? EMPTY
            : catalogSearches.filter((s) => {
                  const key = s.toLowerCase();
                  if (seen.has(key)) return false;
                  seen.add(key);
                  return true;
              });
    const suggestions: Suggestion[] = [
        ...recents.map((text): Suggestion => ({ text, source: 'recent' })),
        ...products.map((text): Suggestion => ({ text, source: 'product' })),
        ...brandTerms.map((text): Suggestion => ({ text, source: 'brand' })),
    ];
    const optionId = (i: number) => `${listId}-opt-${i}`;

    useEffect(() => {
        if (!open || q.length === 1) return;

        const controller = new AbortController();

        const timeout = window.setTimeout(() => {
            setSuggestionState({ query: q, status: 'loading', searches: [], brands: [] });
            void (async () => {
                try {
                    const response = await fetch(`/api/search/suggestions?q=${encodeURIComponent(q)}`, {
                        signal: controller.signal,
                    });
                    if (!response.ok) throw new Error(`Search suggestions failed with status ${response.status}`);

                    const result: unknown = await response.json();
                    if (
                        typeof result !== 'object' ||
                        result === null ||
                        !('searches' in result) ||
                        !('brands' in result) ||
                        !isStringArray(result.searches) ||
                        !isStringArray(result.brands)
                    ) {
                        throw new Error('Search suggestions returned an invalid response');
                    }
                    setSuggestionState({ query: q, status: 'success', searches: result.searches, brands: result.brands });
                } catch (error) {
                    if (controller.signal.aborted) return;
                    console.error('Unable to load search suggestions:', error);
                    setSuggestionState({ query: q, status: 'error', searches: [], brands: [] });
                }
            })();
        }, 200);

        return () => {
            window.clearTimeout(timeout);
            controller.abort();
        };
    }, [open, q]);

    const addRecent = (term: string) => {
        historyRevision.current += 1;
        setRecent((current) =>
            [term, ...current.filter((s) => s.toLowerCase() !== term.toLowerCase())].slice(0, MAX_RECENT)
        );
        setHistoryError(false);

        void (async () => {
            try {
                const response = await fetch('/api/search/history', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ term }),
                });
                if (response.status === 401) {
                    setHistoryOwnerId(null);
                    setHistoryPersistent(false);
                    setHistoryStatus('anonymous');
                    return;
                }
                if (!response.ok) throw new Error(`Saving search history failed with status ${response.status}`);
                setHistoryOwnerId(userId);
                setHistoryPersistent(true);
                setHistoryStatus('ready');
            } catch (error) {
                console.error('Unable to save search history:', error);
                setHistoryError(true);
            }
        })();
    };

    const removeRecent = (term: string) => {
        historyRevision.current += 1;
        setRecent((current) => current.filter((s) => s !== term));
        setHistoryError(false);
        if (historyPersistent === false) return;

        void (async () => {
            try {
                const response = await fetch(`/api/search/history?term=${encodeURIComponent(term)}`, {
                    method: 'DELETE',
                });
                if (response.status === 401) {
                    setHistoryOwnerId(null);
                    setHistoryPersistent(false);
                    setHistoryStatus('anonymous');
                    return;
                }
                if (!response.ok) throw new Error(`Deleting search history failed with status ${response.status}`);
            } catch (error) {
                console.error('Unable to delete search history:', error);
                setHistoryError(true);
            }
        })();
    };

    // Press "/" anywhere to jump to search
    useEffect(() => {
        const onSlash = (e: KeyboardEvent) => {
            const target = e.target as HTMLElement;
            if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
            if (target.isContentEditable || target.closest('input, textarea, select, [role="dialog"]')) return;
            e.preventDefault();
            inputRef.current?.focus();
        };
        window.addEventListener('keydown', onSlash);
        return () => window.removeEventListener('keydown', onSlash);
    }, []);

    const close = useCallback(() => {
        setOpen(false);
        setActive(-1);
    }, []);

    const submit = (term: string) => {
        const text = term.trim().slice(0, 100);
        if (!text) return;
        addRecent(text);
        setValue(text);
        close();
        inputRef.current?.blur();
        router.push(`/products?q=${encodeURIComponent(text)}`);
    };

    const move = (step: 1 | -1) => {
        if (!open) return setOpen(true);
        const total = suggestions.length;
        if (!total) return;
        const next = active < 0 ? (step === 1 ? 0 : total - 1) : (active + step + total) % total;
        setActive(next);
        document.getElementById(optionId(next))?.scrollIntoView({ block: 'nearest' });
    };

    const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        const selected = open ? suggestions[active] : undefined;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            move(e.key === 'ArrowDown' ? 1 : -1);
        } else if (e.key === 'Escape') {
            close();
        } else if (e.key === 'Enter' && selected) {
            e.preventDefault();
            submit(selected.text);
        } else if (e.key === 'Delete' && e.shiftKey && selected?.source === 'recent') {
            e.preventDefault();
            removeRecent(selected.text);
            setActive(-1);
        }
    };

    const optionProps = (i: number) => ({
        id: optionId(i),
        role: 'option',
        'aria-selected': i === active,
        onMouseEnter: () => setActive(i),
        onClick: () => submit(suggestions[i].text),
    });

    return (
        <div
            ref={rootRef}
            className="relative"
            onBlur={(e) => {
                if (!rootRef.current?.contains(e.relatedTarget)) close();
            }}
        >
            <form
                role="search"
                onSubmit={(e) => {
                    e.preventDefault();
                    submit(value);
                }}
                className="group flex w-full items-center gap-2 rounded-full border border-divider bg-surface p-1 pl-4 shadow-[0_7px_22px_rgba(73,52,58,0.07)] transition-all focus-within:border-dusty-rose focus-within:shadow-[0_0_0_4px_rgba(197,143,152,0.18),0_10px_28px_rgba(135,70,84,0.16)]"
            >
                <Sparkles
                    className="size-4 shrink-0 text-dusty-rose transition-transform duration-500 group-focus-within:rotate-90 group-focus-within:scale-125 motion-reduce:transition-none"
                    aria-hidden="true"
                />
                <input
                    ref={inputRef}
                    className="min-w-0 flex-1 bg-transparent py-2 text-base text-text placeholder:text-muted/80 focus:outline-none focus:ring-0"
                    type="text"
                    dir="auto"
                    enterKeyHint="search"
                    placeholder="Find your glow..."
                    aria-label="Search products"
                    role="combobox"
                    aria-expanded={open}
                    aria-controls={listId}
                    aria-autocomplete="list"
                    aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
                    autoComplete="off"
                    value={value}
                    onChange={(e) => {
                        setValue(e.target.value);
                        setActive(-1);
                        setOpen(true);
                    }}
                    onFocus={() => setOpen(true)}
                    onClick={() => setOpen(true)}
                    onKeyDown={onKeyDown}
                />
                {value ? (
                    <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => {
                            setValue('');
                            setActive(-1);
                            inputRef.current?.focus();
                        }}
                        className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-muted hover:bg-beige"
                    >
                        <X className="size-4" aria-hidden="true" />
                    </button>
                ) : (
                    <kbd
                        aria-hidden="true"
                        className="hidden rounded-md border border-divider bg-beige px-2 py-0.5 text-xs text-muted group-focus-within:hidden lg:block"
                    >
                        /
                    </kbd>
                )}
                <button
                    type="submit"
                    aria-label="Search"
                    className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full bg-primary text-white transition hover:bg-primary-hover"
                >
                    <SearchIcon className="size-5" aria-hidden="true" />
                </button>
            </form>

            {open && (
                <div
                    onMouseDown={(e) => e.preventDefault()}
                    className="absolute inset-x-0 top-full z-50 mt-3 overflow-hidden rounded-3xl border border-divider bg-surface text-left text-text shadow-lg"
                >
                    <div className="search-scroll max-h-[min(28rem,60vh)] scroll-pb-6 scroll-pt-10 overflow-y-auto overscroll-contain">
                        <div id={listId} role="listbox" aria-label="Search suggestions">
                            {recents.length > 0 && (
                                <div role="group" aria-label="Recent searches">
                                    <p className={headingClass} aria-hidden="true">Recent</p>
                                    <div className="flex flex-wrap gap-2 px-4 pb-2">
                                        {recents.map((text, i) => (
                                            <div
                                                key={text}
                                                {...optionProps(i)}
                                                className={`flex max-w-full cursor-pointer items-center gap-1.5 rounded-full border py-1 pl-3 pr-1 text-sm ${
                                                    i === active ? 'border-dusty-rose bg-beige' : 'border-divider'
                                                }`}
                                            >
                                                <Clock className="size-3.5 shrink-0 text-dusty-rose" aria-hidden="true" />
                                                <span dir="auto" className="truncate">{text}</span>
                                                <button
                                                    type="button"
                                                    tabIndex={-1}
                                                    aria-label={`Remove ${text} from recent searches`}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        removeRecent(text);
                                                        setActive(-1);
                                                    }}
                                                    className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-full text-muted hover:bg-beige"
                                                >
                                                    <X className="size-3.5" aria-hidden="true" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {products.length > 0 && (
                                <div role="group" aria-label="Suggestions">
                                    <p className={headingClass} aria-hidden="true">Suggestions</p>
                                    {products.map((text, n) => {
                                        const i = recents.length + n;
                                        return (
                                            <div
                                                key={text}
                                                {...optionProps(i)}
                                                className={`mx-2 flex cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 ${i === active ? 'bg-beige' : ''}`}
                                            >
                                                <SearchIcon className="size-4 shrink-0 text-dusty-rose" aria-hidden="true" />
                                                <span dir="auto" className="min-w-0 flex-1 truncate">
                                                    <Highlight text={text} query={q} />
                                                </span>
                                                <ArrowRight
                                                    className={`size-4 shrink-0 text-primary transition ${i === active ? '' : '-translate-x-2 opacity-0'}`}
                                                    aria-hidden="true"
                                                />
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {brandTerms.length > 0 && (
                                <div role="group" aria-label="Brands">
                                    <p className={headingClass} aria-hidden="true">Brands</p>
                                    <div className="grid grid-cols-3 gap-2 px-3 sm:grid-cols-4">
                                        {brandTerms.map((text, n) => {
                                            const i = recents.length + products.length + n;
                                            return (
                                                <div
                                                    key={text}
                                                    {...optionProps(i)}
                                                    className={`flex min-w-0 cursor-pointer flex-col items-center gap-1.5 rounded-2xl p-2 ${i === active ? 'bg-beige' : ''}`}
                                                >
                                                    <span
                                                        aria-hidden="true"
                                                        className={`grid size-12 place-items-center rounded-full border font-display text-xl text-primary transition ${
                                                            i === active ? 'scale-110 border-primary bg-surface' : 'border-dusty-rose bg-beige'
                                                        }`}
                                                    >
                                                        {text.charAt(0).toUpperCase()}
                                                    </span>
                                                    <span className="w-full truncate text-center text-xs">
                                                        <Highlight text={text} query={q} />
                                                    </span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div role="status">
                            {historyError && (
                                <p className="px-4 py-3 text-sm text-error">Could not update search history.</p>
                            )}
                            {historyStatus === 'error' && (
                                <p className="px-4 py-3 text-sm text-error">Search history could not be loaded.</p>
                            )}
                            {historyPersistent === false && userHistory.length > 0 && (
                                <p className="px-4 py-3 text-sm text-muted">Sign in to save your search history.</p>
                            )}
                            {loading && suggestions.length === recents.length && (
                                <div className="space-y-2 px-4 py-3">
                                    <span className="sr-only">Loading suggestions</span>
                                    <div className="h-4 w-2/3 animate-pulse rounded-full bg-beige motion-reduce:animate-none" />
                                    <div className="h-4 w-1/2 animate-pulse rounded-full bg-beige motion-reduce:animate-none" />
                                </div>
                            )}
                            {failed && <p className="px-4 py-3 text-sm text-muted">Suggestions are unavailable right now.</p>}
                            {!loading && !failed && suggestions.length === 0 && (
                                <p className="px-4 py-3 text-sm text-muted">
                                    {q.length === 1 ? 'Type another character to see suggestions.' : 'No matches. Press Enter to search anyway.'}
                                </p>
                            )}
                        </div>

                        <div aria-hidden="true" className="pointer-events-none sticky bottom-0 h-6 bg-linear-to-t from-surface to-transparent" />
                    </div>
                </div>
            )}
        </div>
    );
}