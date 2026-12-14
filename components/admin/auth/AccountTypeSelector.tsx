import type { LoginAccountType } from "@/lib/validators/authSchema";

export default function AccountTypeSelector({
  value, onChange, disabled, legend = "Account type",
}: {
  value: LoginAccountType;
  onChange: (value: LoginAccountType) => void;
  disabled?: boolean;
  legend?: string;
}) {
  return (
    <fieldset disabled={disabled} className="mb-2 min-w-0">
      <legend className="mb-3 text-base text-black">{legend}</legend>
      <div className="grid grid-cols-2 gap-1 rounded-full border border-gray-200 bg-gray-50 p-1">
        {([["supplier", "Supplier"], ["manager", "Station manager"]] as const).map(([type, label]) => (
          <label key={type} className="relative min-w-0 cursor-pointer">
            <input type="radio" name="accountType" value={type} checked={value === type}
              onChange={() => onChange(type)} className="peer sr-only" />
            <span className="flex min-h-11 items-center justify-center rounded-full px-3 py-2 text-center text-sm font-medium text-gray-600 peer-checked:bg-primary-500 peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-primary-500 peer-disabled:opacity-60">
              {label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
