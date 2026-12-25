"use client";

import {
  type KeyboardEvent,
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { type PromptSegment, splitPlaceholders } from "@/lib/placeholders";

/**
 * Click-to-fill blanks on the prompt page.
 *
 * The provider holds what the reader typed; <FillablePrompt> edits it and
 * <CopyButton> reads the finished text, so copy, "Open in …" and the
 * sticky bar all use the filled version.
 *
 * Values are keyed by position, not by name: prompts often reuse a name
 * for different things ("{amount}" for rent, then for savings), so
 * filling one must never fill the others.
 */
interface PromptFill {
  segments: PromptSegment[];
  values: Record<number, string>;
  setValue: (index: number, value: string) => void;
  clear: () => void;
  /** The prompt with every filled blank replaced by its value. */
  text: string;
}

const PromptFillContext = createContext<PromptFill | null>(null);

export function PromptFillProvider({
  text: source,
  children,
}: {
  text: string;
  children: ReactNode;
}) {
  const [values, setValues] = useState<Record<number, string>>({});
  const segments = useMemo(() => splitPlaceholders(source), [source]);

  const setValue = useCallback((index: number, value: string) => {
    setValues((prev) => {
      const next = { ...prev };
      if (value.trim()) next[index] = value;
      else delete next[index];
      return next;
    });
  }, []);
  const clear = useCallback(() => setValues({}), []);

  const fill = useMemo(
    () => ({
      segments,
      values,
      setValue,
      clear,
      text: segments.map((seg, i) => values[i] ?? seg.text).join(""),
    }),
    [segments, values, setValue, clear],
  );

  return <PromptFillContext value={fill}>{children}</PromptFillContext>;
}

/** The filled prompt text, or null outside a <PromptFillProvider>. */
export function useFilledPromptText(): string | null {
  return useContext(PromptFillContext)?.text ?? null;
}

/** The prompt body, with each {blank} editable in place. */
export function FillablePrompt({ maxHeight }: { maxHeight: string }) {
  const fill = useContext(PromptFillContext);
  if (!fill) return null;
  const { segments, values, setValue, clear } = fill;
  const total = segments.filter((s) => s.ph).length;
  const filled = Object.keys(values).length;

  return (
    <>
      {total > 0 && (
        <div className="flex min-h-9 items-center justify-between gap-3 border-b border-border px-4 text-[12px] text-muted-foreground md:px-5">
          <span aria-live="polite">
            {filled > 0
              ? `${filled} of ${total} filled in`
              : "Click or tap a highlighted blank to fill it in."}
          </span>
          {filled > 0 && (
            <button
              type="button"
              onClick={clear}
              className="press -mr-2 rounded-md px-2 py-1 font-medium transition-colors duration-200 hover:text-foreground"
            >
              Clear
            </button>
          )}
        </div>
      )}
      <pre
        className="m-0 overflow-auto border-0 bg-transparent p-4 font-mono text-[13px] leading-[1.75] whitespace-pre-wrap text-foreground/90 md:p-5 md:text-[14px]"
        style={{ maxHeight }}
      >
        {segments.map((seg, i) =>
          seg.ph ? (
            <Blank
              key={i}
              name={seg.text}
              value={values[i]}
              onChange={(value) => setValue(i, value)}
            />
          ) : (
            seg.text
          ),
        )}
      </pre>
    </>
  );
}

/**
 * One blank. Enter or leaving the field saves, Shift+Enter adds a line,
 * Escape cancels, and saving an empty field restores the blank.
 *
 * At rest it is a span with a button role rather than a <button>, because
 * buttons can't wrap across lines and many blanks are long phrases.
 */
function Blank({
  name,
  value,
  onChange,
}: {
  name: string;
  value: string | undefined;
  onChange: (value: string) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const editing = draft !== null;
  const field = useRef<HTMLTextAreaElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  // Set when the keyboard closes the field: ignore the blur that follows
  // and give focus back to the blank.
  const closedByKey = useRef(false);

  useLayoutEffect(() => {
    if (editing) {
      closedByKey.current = false;
      field.current?.focus();
      field.current?.select();
    } else if (closedByKey.current) {
      closedByKey.current = false;
      label.current?.focus();
    }
  }, [editing]);

  // Grow with the text, including lines that wrap.
  useLayoutEffect(() => {
    const el = field.current;
    if (!el || draft === null) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [draft]);

  if (draft === null) {
    const open = () => setDraft(value ?? "");
    return (
      <span
        ref={label}
        data-blank
        role="button"
        tabIndex={0}
        aria-label={value ? `Edit ${name}: ${value}` : `Fill in ${name}`}
        className={value ? "ph ph-fill ph-filled" : "ph ph-fill"}
        onClick={() => {
          // Dragging to select the text is not a click on the blank.
          if (window.getSelection()?.isCollapsed !== false) open();
        }}
        onKeyDown={(e) => {
          if (e.key !== "Enter" && e.key !== " ") return;
          e.preventDefault();
          open();
        }}
      >
        {value ?? name}
      </span>
    );
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    // Enter also confirms a word in IME input; leave that one alone.
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      closedByKey.current = true;
      onChange(draft ?? "");
      setDraft(null);
    } else if (e.key === "Escape") {
      e.preventDefault();
      closedByKey.current = true;
      setDraft(null);
    }
  }

  const longestLine = Math.max(
    ...(draft || name).split("\n").map((line) => line.length),
  );

  return (
    <textarea
      ref={field}
      rows={1}
      value={draft}
      placeholder={name}
      aria-label={`Fill in ${name}`}
      onChange={(e) => setDraft(e.target.value)}
      onKeyDown={onKeyDown}
      onBlur={() => {
        if (closedByKey.current) return;
        onChange(draft);
        setDraft(null);
      }}
      className="ph-input"
      style={{ width: `calc(${longestLine + 1}ch + 0.8em)` }}
    />
  );
}
