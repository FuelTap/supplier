import { cn } from "@/lib/utils";
import { ArrowUpRight, Check } from "lucide-react";
import Link from "next/link";

export type SetupChecklistStep = {
  key: string;
  title: string;
  text: React.ReactNode;
  done: boolean;
  icon: React.ReactNode;
  action?: { label: string } & (
    | { href: string }
    | { onClick: () => void }
    | { disabled: true }
  );
};

const actionClass =
  "col-start-2 flex min-h-11 w-fit cursor-pointer items-center gap-2 rounded-full border border-gray-200 bg-white px-4 text-sm font-medium whitespace-nowrap text-black hover:bg-gray-100 sm:col-start-3 sm:row-start-1 sm:h-12";

export default function SetupChecklist({
  steps,
  description,
  strikeCompleted = "all",
}: {
  steps: SetupChecklistStep[];
  description: string;
  strikeCompleted?: "all" | "first";
}) {
  const completed = steps.filter((s) => s.done).length;
  const firstOpen = steps.findIndex((s) => !s.done);

  return (
    <section className="mt-8 max-w-158" aria-labelledby="setup-title">
      <h2 id="setup-title" className="text-xl font-medium text-black">
        Complete your account setup
      </h2>
      <p className="text-grey-800 mt-2 text-base">{description}</p>

      <div className="mt-4 flex items-center gap-3">
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={steps.length}
          aria-valuenow={completed}
          aria-label="Setup progress"
          className="h-2 flex-1 overflow-hidden rounded-full bg-yellow-100"
        >
          <div
            className="h-full bg-[#FFC300] transition-[width] duration-500"
            style={{ width: `${(completed / steps.length) * 100}%` }}
          />
        </div>
        <p className="text-grey-800 shrink-0 text-sm sm:text-base">
          <span className="font-medium text-black">
            {completed}/{steps.length}
          </span>{" "}
          Completed
        </p>
      </div>

      <ol className="mt-6 flex flex-col gap-4">
        {steps.map((step, index) => {
          const enabled = index === firstOpen;
          return (
            <li
              key={step.key}
              className={cn(
                "grid items-center gap-x-3 gap-y-3 rounded-2xl border px-4 py-4 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-x-4 sm:px-5",
                step.done
                  ? "grid-cols-[auto_minmax(0,1fr)_auto] border-gray-100 bg-white/70"
                  : "grid-cols-[auto_minmax(0,1fr)] border-transparent bg-green-50",
              )}
            >
              <span
                aria-hidden="true"
                className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-green-500 sm:size-14 [&_svg]:size-6"
              >
                {step.icon}
              </span>
              <div
                className={cn(
                  "min-w-0 flex-1",
                  step.done &&
                    (strikeCompleted === "all" || index === 0) &&
                    "text-grey-800 line-through",
                )}
              >
                <h3
                  className={`text-base leading-tight font-medium text-black sm:text-xl ${step.done && "line-through"}`}
                >
                  {step.title}
                </h3>
                <p
                  className={`text-grey-800 mt-1 text-sm leading-snug sm:text-base ${step.done && "line-through"}`}
                >
                  {step.text}
                </p>
              </div>
              {step.done ? (
                <span className="col-start-3 row-start-1 flex size-9 shrink-0 items-center justify-center rounded-full bg-green-500 text-white sm:size-11">
                  <Check size={20} aria-label="Completed" />
                </span>
              ) : step.action && enabled && !("disabled" in step.action) ? (
                "href" in step.action ? (
                  <Link href={step.action.href} className={actionClass}>
                    {step.action.label}
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={step.action.onClick}
                    className={actionClass}
                  >
                    {step.action.label}
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </button>
                )
              ) : step.action ? (
                <span
                  aria-disabled="true"
                  className="col-start-2 flex min-h-11 w-fit cursor-not-allowed items-center gap-2 rounded-full bg-white/70 px-4 text-sm whitespace-nowrap text-gray-400 sm:col-start-3 sm:row-start-1 sm:h-12"
                >
                  {step.action.label}
                  <ArrowUpRight size={16} aria-hidden="true" />
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
