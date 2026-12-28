import * as Dialog from '@radix-ui/react-dialog';
import type { RefObject } from 'react';

interface ResetSettingsDialogProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  /** The control that opened the dialog. Focus goes back to it when the dialog closes. */
  returnFocusRef?: RefObject<HTMLElement | null>;
}

/**
 * Confirmation shown before Settings are reset to their defaults. Built on Radix Dialog, so
 * focus is trapped inside, Escape cancels, and focus returns to the control that opened it.
 * The first focusable control is Cancel, so a stray Enter never wipes preferences.
 */
export default function ResetSettingsDialog({
  open,
  onCancel,
  onConfirm,
  returnFocusRef,
}: ResetSettingsDialogProps) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) onCancel();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm" />
        <Dialog.Content
          data-testid="settings-reset-dialog"
          className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-white/10 bg-[#0A0F1A] p-6 focus:outline-none"
          onCloseAutoFocus={(event) => {
            const target = returnFocusRef?.current;
            if (!target) return;
            event.preventDefault();
            const usable = target.isConnected && !(target as HTMLButtonElement).disabled;
            if (usable) {
              target.focus();
              return;
            }
            // The opener is disabled once everything is back to defaults, so a disabled
            // control cannot take focus. Move it to the page instead of losing it.
            const main = document.getElementById('main-content');
            if (main) {
              main.setAttribute('tabindex', '-1');
              main.focus();
            }
          }}
        >
          <Dialog.Title className="text-lg font-bold text-white">Reset all settings?</Dialog.Title>
          <Dialog.Description className="mt-2 text-sm leading-relaxed text-gray-300">
            This puts every preference back to its default: the network badge, sound effects,
            streamer mode, the compact dashboard and the motion setting. It cannot be undone.
          </Dialog.Description>
          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onCancel}
              data-testid="settings-reset-cancel"
              className="btn-ghost rounded-lg px-5 py-2.5 text-sm font-bold"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              data-testid="settings-reset-confirm"
              className="btn-primary rounded-lg px-5 py-2.5 text-sm font-bold"
            >
              Reset settings
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
