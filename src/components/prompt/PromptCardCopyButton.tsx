"use client";

import { CheckIcon, CopyIcon } from "lucide-react";
import { type MouseEvent, useState } from "react";
import { toast } from "sonner";
import { copyFullPrompt } from "@/lib/copy-prompt";
import { notifyGuestCopy } from "@/lib/guest-funnel";
import { getModelLauncher } from "@/lib/model-launchers";

interface PromptCardCopyButtonProps {
  promptId: string;
  promptText: string;
  /** When provided, the copy toast offers an "Open in <Model>" action. */
  modelSlug?: string;
}

/**
 * Inline copy button for prompt cards. Copies the FULL prompt (cards
 * only hold a preview), morphs Copy → Check for 1.8s, confirms with a
 * toast. Stops link propagation so the card doesn't navigate.
 */
export function PromptCardCopyButton({
  promptId,
  promptText,
  modelSlug,
}: PromptCardCopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const launcher = getModelLauncher(modelSlug);

  async function handleClick(e: MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();

    try {
      const fullText = await copyFullPrompt(promptId, promptText);
      setCopied(true);
      toast.success("Prompt copied", {
        description: "Paste it into your AI tool.",
        action: launcher
          ? {
              label: launcher.label,
              onClick: () => {
                window.open(
                  launcher.build(fullText),
                  "_blank",
                  "noopener",
                );
              },
            }
          : undefined,
      });
      // fire-and-forget telemetry + guest-funnel signal
      fetch(`/api/prompts/${promptId}/copy`, { method: "POST" }).catch(() => {});
      void notifyGuestCopy();
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Couldn't copy", {
        description: "Open the prompt to copy manually.",
      });
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={copied ? "Copied" : "Copy prompt"}
      className={`press relative grid size-8 place-items-center overflow-hidden rounded-lg transition-colors duration-200 ${
        copied
          ? "bg-primary/12 text-primary"
          : "text-muted-foreground hover:bg-accent hover:text-foreground"
      }`}
    >
      {/* Check icon — revealed on copy */}
      <span
        className={`absolute transition-all duration-200 ease-[var(--ease-out)] ${
          copied
            ? "scale-100 opacity-100"
            : "scale-50 opacity-0"
        }`}
      >
        <CheckIcon className="size-3.5" strokeWidth={2.5} />
      </span>

      {/* Copy icon — default state */}
      <span
        className={`absolute transition-all duration-200 ease-[var(--ease-out)] ${
          copied
            ? "scale-50 opacity-0"
            : "scale-100 opacity-100"
        }`}
      >
        <CopyIcon className="size-3.5" strokeWidth={1.8} />
      </span>
    </button>
  );
}
