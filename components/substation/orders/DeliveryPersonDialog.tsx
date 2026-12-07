"use client";

import { Dialog } from "@base-ui/react/dialog";
import { ChevronLeft } from "lucide-react";
import { useState } from "react";
import { FormField, outlinePillClass, PillInput, primaryPillClass } from "@/components/admin/ui/PillInput";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { DeliveryPerson } from "@/lib/data/mock-station-order";

function localPhoneNumber(value: string) {
  return value.replace(/\D/g, "").replace(/^(234|0)(?=\d{10}$)/, "");
}

function maskedPhone(value: string) {
  const local = `0${localPhoneNumber(value)}`;
  return `${local.slice(0, 4)}***${local.slice(-5)}`;
}

export default function DeliveryPersonDialog({
  people,
  current,
  onAssign,
  onClose,
}: {
  people: DeliveryPerson[];
  current: DeliveryPerson | null;
  onAssign: (person: DeliveryPerson) => void;
  onClose: () => void;
}) {
  const [manual, setManual] = useState(false);
  const [selection, setSelection] = useState(current?.id ?? "");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const phoneNumber = localPhoneNumber(phone);
  const selected = people.find(({ id }) => id === selection);
  const isValid = manual
    ? Boolean(name.trim() && /^[1-9]\d{9}$/.test(phoneNumber))
    : Boolean(selected && selected.id !== current?.id);
  const personOptions = people.map((person) => ({
    value: person.id,
    label: `${person.name} - ${maskedPhone(person.phone)}`,
  }));

  function assign() {
    if (!isValid) return;
    if (manual) {
      onAssign({ id: crypto.randomUUID(), name: name.trim(), phone: `+234${phoneNumber}` });
    } else if (selected) {
      onAssign(selected);
    }
  }

  return (
    <Dialog.Root open onOpenChange={(open) => { if (!open) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[1500] bg-black/40" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-[1500] max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-128.5 -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[2rem] bg-white p-5 shadow-lg outline-none sm:p-8">
          <form onSubmit={(event) => { event.preventDefault(); assign(); }} className="flex min-h-100 flex-col gap-6 sm:min-h-109">
            <header className="flex items-start gap-3">
              <button
                type="button"
                aria-label={manual ? "Back to delivery people" : "Close assignment"}
                className="grid size-12 shrink-0 cursor-pointer place-items-center rounded-full bg-gray-100 text-black hover:bg-grey-200 sm:size-14"
                onClick={() => manual ? setManual(false) : onClose()}
              >
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
              <div>
                <Dialog.Title className="text-xl font-semibold text-black">Assign Delivery Person</Dialog.Title>
                <Dialog.Description className="text-grey-800 mt-1 text-sm sm:text-base">
                  Choose a delivery person to handle this order.
                </Dialog.Description>
              </div>
            </header>

            {manual ? (
              <div className="space-y-4">
                <FormField label="Full Name" htmlFor="delivery-person-name">
                  <PillInput id="delivery-person-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Enter full name" autoComplete="name" required />
                </FormField>
                <FormField label="Phone Number" htmlFor="delivery-person-phone">
                  <div className="focus-within:ring-primary-400 flex h-12.5 items-stretch overflow-hidden rounded-full border border-gray-200 focus-within:ring-2">
                    <span className="text-primary-400 flex items-center bg-gray-100 px-4 text-sm font-medium">+234</span>
                    <input
                      id="delivery-person-phone"
                      type="tel"
                      autoComplete="tel-national"
                      className="h-full! w-full min-w-0 rounded-none! border-0! bg-white! px-3! text-sm! outline-none"
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      placeholder="e.g. 7034567890"
                      required
                    />
                  </div>
                </FormField>
              </div>
            ) : (
              <div className="space-y-3">
                <Select items={personOptions} value={selection || null} onValueChange={(value) => setSelection(value ?? "")}>
                  <SelectTrigger
                    aria-label="Delivery person"
                    className="data-[size=default]:h-12 w-full cursor-pointer rounded-full border-gray-200 px-4"
                  >
                    <SelectValue placeholder="Choose delivery person" />
                  </SelectTrigger>
                  <SelectContent
                    align="start"
                    alignItemWithTrigger={false}
                    positionerClassName="z-[1510]"
                    className="max-h-72 rounded-2xl border border-grey-200 p-0"
                  >
                    <SelectGroup className="m-0 p-0">
                      <SelectLabel className="text-grey-800 px-4 py-3">Delivery Person</SelectLabel>
                      {personOptions.map(({ value, label }) => (
                        <SelectItem key={value} value={value} className="data-selected:bg-primary-50 data-selected:text-primary-500 min-h-12 cursor-pointer rounded-none border-t border-grey-200 px-4">
                          {label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <button type="button" onClick={() => setManual(true)} className="text-primary-500 cursor-pointer rounded px-1 text-sm font-semibold hover:underline">
                  Add a delivery person
                </button>
              </div>
            )}

            <div className="mt-auto grid gap-3 sm:grid-cols-2 sm:gap-4">
              <button type="button" className={outlinePillClass} onClick={onClose}>Cancel</button>
              <button type="submit" className={primaryPillClass} disabled={!isValid}>Assign Delivery Person</button>
            </div>
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
