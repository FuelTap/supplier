"use client";

import { Dialog } from "@base-ui/react/dialog";

export default function WorkspaceDialog({
  open,
  onClose,
  title,
  description,
  children,
  busy = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  children: React.ReactNode;
  busy?: boolean;
}) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next && !busy) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[1500] bg-black/20 backdrop-blur-sm" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-[1500] max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[514px] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[2rem] bg-white p-5 shadow-lg outline-none sm:p-8">
          <Dialog.Title className="text-xl font-medium">{title}</Dialog.Title>
          <Dialog.Description className="text-grey-800 mt-1.5 text-sm leading-snug sm:text-base">
            {description}
          </Dialog.Description>
          {children}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
