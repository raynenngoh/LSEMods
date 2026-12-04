"use client";

import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import { ChevronRight } from "lucide-react";
import { toast } from "sonner";
import {
  analyse,
  displayStatus,
  displayStatusLabel,
  marksFor,
  parseMarkInput,
  schemeForYears,
  TARGET_OPTIONS,
  targetLabel,
  type DisplayStatus,
  type GradeCourse,
  type TargetClass,
  type TargetResult,
} from "@/lib/gradeLogic";
import { isValidCourseCode } from "@/lib/async";
import { gradeActions, useGrades } from "@/lib/gradeStore";
import type { Plan } from "@/lib/planStore";
import type { IndexEntry } from "@/lib/types";
import { unitLabel } from "@/lib/labels";
import { cn } from "@/lib/cn";
import { MenuSelect } from "./MenuSelect";

function TargetClassSegment({
  value,
  onChange,
  labelledBy,
}: {
  value: TargetClass;
  onChange: (next: TargetClass) => void;
  labelledBy: string;
}) {
  const groupRef = useRef<HTMLDivElement>(null);
  const safeValue = TARGET_OPTIONS.includes(value) ? value : "First";
  const index = Math.max(0, TARGET_OPTIONS.indexOf(safeValue));
  const count = TARGET_OPTIONS.length;

  const select = (next: TargetClass) => {
    onChange(next);
    const i = TARGET_OPTIONS.indexOf(next);
    requestAnimationFrame(() => {
      const radios = groupRef.current?.querySelectorAll<HTMLElement>('[role="radio"]');
      radios?.[i]?.focus();
    });
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      select(TARGET_OPTIONS[(index + 1) % count]!);
      return;
    }
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      select(TARGET_OPTIONS[(index - 1 + count) % count]!);
      return;
    }
    if (e.key === "Home") {
      e.preventDefault();
      select(TARGET_OPTIONS[0]!);
      return;
    }
    if (e.key === "End") {
      e.preventDefault();
      select(TARGET_OPTIONS[count - 1]!);
    }
  };

  return (
    <div
      ref={groupRef}
      role="radiogroup"
      aria-labelledby={labelledBy}
      className="relative grid w-full grid-cols-2 gap-1 rounded-[var(--radius-control)] border border-line bg-lilac-deep p-1 sm:grid-cols-4 sm:gap-0"
      onKeyDown={onKeyDown}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-1 left-1 z-0 hidden w-[calc((100%-0.5rem)/4)] rounded-[calc(var(--radius-control)-4px)] bg-mint shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:block"
        style={{ transform: `translateX(${index * 100}%)` }}
      />
      {TARGET_OPTIONS.map((cls) => {
        const active = cls === safeValue;
        return (
          <button
            key={cls}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={targetLabel(cls)}
            tabIndex={active ? 0 : -1}
            className={cn(
              "relative z-10 min-h-11 rounded-[calc(var(--radius-control)-4px)] px-1.5 text-sm font-semibold transition-colors duration-200 motion-reduce:transition-none",
              active
                ? "bg-mint text-night sm:bg-transparent"
                : "text-muted hover:bg-lilac hover:text-night sm:hover:bg-transparent sm:hover:text-night",
            )}
            onClick={() => select(cls)}
          >
            {cls}
          </button>
        );
      })}
    </div>
  );
}

function shortTargetLabel(cls: TargetClass): string {
  return cls;
}

function statusPillClass(status: DisplayStatus): string {
  if (status === "possible") {
    return "border-status-plan-border bg-mint text-night";
  }
  if (status === "tight") {
    return "border-status-check-border bg-marigold text-night";
  }
  return "border-line-strong bg-lilac text-muted";
}

function yearPoolCount(courses: GradeCourse[], year: number): number {
  return courses
    .filter((c) => c.year === year)
    .reduce((n, c) => n + marksFor(c.units), 0);
}

function fyaBandCopy(fya: number): string {
  if (fya >= 70) return "First range (70+)";
  if (fya >= 60) return "Upper second range (60+)";
  if (fya >= 50) return "Lower second range (50+)";
  if (fya >= 40) return "Third class range (40+)";
  return "below Third class range";
}

function laterYearsPhrase(years: 3 | 4): string {
  return years === 3 ? "Years 2 and 3" : "Years 2 to 4";
}

function laterYearsShort(years: 3 | 4): string {
  return years === 3 ? "Years 2–3" : "Years 2–4";
}

function statusSentence(
  selected: TargetResult | undefined,
  analysis: ReturnType<typeof analyse>,
  schemeYears: 3 | 4,
): string | null {
  if (!selected) return null;
  const laterEntered = Math.max(
    0,
    analysis.known.length - (analysis.fya != null ? 2 : 0),
  );
  const onlyYear1 = analysis.fya != null && laterEntered === 0;

  if (onlyYear1) {
    return `Your Year 1 average is in ${fyaBandCopy(analysis.fya!)}. ${laterYearsPhrase(schemeYears)} decide most of your degree.`;
  }

  if (selected.status === "out_of_reach") {
    return `A ${shortTargetLabel(selected.cls)} is out of reach with the scores you have left.`;
  }

  if (selected.status === "secured") {
    return `You've already got enough marks for a ${shortTargetLabel(selected.cls)}, subject to fail penalties.`;
  }

  if (selected.routeAggAverage != null && analysis.remaining > 0) {
    return `To keep a ${shortTargetLabel(selected.cls)} in reach, you need about ${Math.round(selected.routeAggAverage)} in your remaining marks.`;
  }

  if (analysis.known.length === 0) {
    return null;
  }

  return null;
}

export function GradesPanel({
  plan,
  byCode,
  onOpenDegreePlan,
}: {
  plan: Plan;
  byCode: Map<string, IndexEntry>;
  onOpenDegreePlan?: () => void;
}) {
  const grades = useGrades();
  const [extraCode, setExtraCode] = useState("");
  const [extraYear, setExtraYear] = useState(1);
  const [extraUnits, setExtraUnits] = useState<0.5 | 1>(1);
  const [extras, setExtras] = useState<
    { code: string; year: number; units: number }[]
  >([]);
  const [target, setTarget] = useState<TargetClass>("First");

  const scheme = schemeForYears(plan.years);

  const courses: GradeCourse[] = useMemo(() => {
    const fromPlan = plan.items.map((i) => ({
      code: i.code,
      year: i.year,
      units: byCode.get(i.code)?.units ?? null,
      mark: grades[i.code] ?? null,
    }));
    const inPlan = new Set(plan.items.map((i) => i.code));
    const extra = extras
      .filter((e) => !inPlan.has(e.code))
      .map((e) => ({
        code: e.code,
        year: e.year,
        units: byCode.get(e.code)?.units ?? e.units,
        mark: grades[e.code] ?? null,
      }));
    return [...fromPlan, ...extra];
  }, [plan.items, extras, byCode, grades]);

  const analysis = useMemo(() => analyse(scheme, courses), [scheme, courses]);
  const selected =
    analysis.targets.find((t) => t.cls === target) ??
    analysis.targets.find((t) => TARGET_OPTIONS.includes(t.cls)) ??
    analysis.targets[0];

  const totalMarks = scheme.laterMarks + 2;
  const filled = analysis.known.length;
  const laterEntered = Math.max(0, filled - (analysis.fya != null ? 2 : 0));
  const laterPlanned = courses
    .filter((c) => c.year >= 2)
    .reduce((n, c) => n + marksFor(c.units), 0);
  const planIncomplete = laterPlanned < scheme.laterMarks;
  const pill = selected ? displayStatus(selected) : "possible";
  const sentence = statusSentence(selected, analysis, scheme.years);
  const otherWarnings = analysis.warnings.filter(
    (w) => !w.startsWith("Years 2+ have"),
  );
  const pct = totalMarks > 0 ? Math.min(100, Math.round((filled / totalMarks) * 100)) : 0;

  const years = Array.from({ length: plan.years }, (_, i) => i + 1);
  const y1Pool = yearPoolCount(courses, 1);
  const targetName = selected
    ? shortTargetLabel(selected.cls)
    : shortTargetLabel(target);

  return (
    <div className="flex flex-col gap-3">
      <section className="rounded-[var(--radius)] border border-line bg-surface p-3 sm:p-4">
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
            <div className="min-w-0">
              <h2 className="font-display text-lg font-bold tracking-tight text-night sm:text-xl">
                Grade tracker
              </h2>
              <p className="mt-0.5 max-w-prose text-sm leading-snug text-muted">
                Enter marks as results land. Degree Plan courses appear here
                automatically.
              </p>
            </div>
            <div className="w-full shrink-0 sm:max-w-md">
              <span
                id="grade-target-lead"
                className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted"
              >
                Target class
              </span>
              <TargetClassSegment
                value={target}
                onChange={setTarget}
                labelledBy="grade-target-lead"
              />
            </div>
          </div>

          <div aria-live="polite">
            {analysis.final ? (
              <div className="grades-outcome">
                <p className="font-data text-[11px] font-semibold uppercase tracking-[0.12em] text-indigo">
                  Final classification
                </p>
                <div className="mt-1.5 flex flex-wrap items-end justify-between gap-3">
                  <p className="font-display text-3xl font-extrabold tracking-[-0.03em] text-night sm:text-4xl">
                    {targetLabel(analysis.final.cls)}
                  </p>
                  <p className="text-sm text-muted">
                    From all{" "}
                    <span className="font-data tabular-nums text-night">
                      {totalMarks}
                    </span>{" "}
                    marks · aggregate{" "}
                    <span className="font-data tabular-nums text-night">
                      {Math.round(analysis.final.aggregate)}
                    </span>
                  </p>
                </div>
              </div>
            ) : (
              <div className="grades-outcome">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "inline-flex min-h-8 items-center rounded-full border px-3 text-xs font-bold",
                          statusPillClass(pill),
                        )}
                      >
                        {displayStatusLabel(pill)}
                      </span>
                      <span className="text-sm text-muted">
                        for a{" "}
                        <span className="font-semibold text-night">{targetName}</span>
                      </span>
                    </div>
                    <p className="max-w-xl text-sm leading-snug text-text-2">
                      {sentence ??
                        "Enter scores below to see where you stand against your target."}
                    </p>
                  </div>

                  <div className="shrink-0 sm:text-right">
                    <p className="font-data text-[11px] font-semibold uppercase tracking-[0.12em] text-indigo">
                      Year 1 average
                    </p>
                    <p
                      className={cn(
                        "mt-0.5 font-display text-4xl font-extrabold leading-none tracking-[-0.03em] tabular-nums sm:text-5xl",
                        analysis.fya != null ? "text-night" : "text-muted",
                      )}
                    >
                      {analysis.fya != null ? Math.round(analysis.fya) : "—"}
                    </p>
                    <p className="mt-1.5 text-xs text-muted">
                      {analysis.fya != null
                        ? `Best 6 of ${Math.max(y1Pool, 6)} · counts as 2 marks`
                        : "Need Year 1 marks to unlock"}
                    </p>
                  </div>
                </div>

                <div className="mt-3 space-y-1.5">
                  <div className="flex items-baseline justify-between gap-3 text-xs text-muted">
                    <span>
                      <span className="font-data tabular-nums text-night">
                        {filled}
                      </span>{" "}
                      of{" "}
                      <span className="font-data tabular-nums text-night">
                        {totalMarks}
                      </span>{" "}
                      classification marks
                    </span>
                    <span className="font-data tabular-nums text-indigo">{pct}%</span>
                  </div>
                  <div
                    className="grades-progress-track"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={totalMarks}
                    aria-valuenow={filled}
                    aria-label={`Classification marks entered: ${filled} of ${totalMarks}`}
                  >
                    <span
                      className="grades-progress-fill motion-reduce:transition-none"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {!analysis.final ? (
            <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              <div className="grades-fact-later rounded-[var(--radius-inner)] px-3 py-2.5">
                <dt className="text-xs font-medium opacity-80">
                  {laterYearsShort(scheme.years)}
                </dt>
                <dd className="mt-0.5 font-data text-base font-bold tabular-nums">
                  {laterEntered}
                  <span className="font-medium opacity-70">
                    {" "}
                    / {scheme.laterMarks}
                  </span>
                </dd>
              </div>
              <div className="grades-fact-entered rounded-[var(--radius-inner)] px-3 py-2.5">
                <dt className="text-xs font-medium opacity-80">Entered overall</dt>
                <dd className="mt-0.5 font-data text-base font-bold tabular-nums">
                  {filled}
                  <span className="font-medium opacity-70"> / {totalMarks}</span>
                </dd>
              </div>
              <div className="grades-fact-needed col-span-2 rounded-[var(--radius-inner)] px-3 py-2.5 sm:col-span-1">
                <dt className="text-xs font-medium opacity-80">Still needed</dt>
                <dd className="mt-0.5 font-data text-base font-bold tabular-nums">
                  {analysis.remaining}
                  <span className="ml-1 font-sans text-sm font-normal opacity-70">
                    marks
                  </span>
                </dd>
              </div>
            </dl>
          ) : null}

          {planIncomplete ? (
            <p className="text-sm leading-relaxed text-muted">
              Degree Plan covers{" "}
              <span className="tabular-nums text-text-2">{laterPlanned}</span> of{" "}
              <span className="tabular-nums text-text-2">{scheme.laterMarks}</span>{" "}
              {laterYearsShort(scheme.years)} marks.
              {onOpenDegreePlan ? (
                <>
                  {" "}
                  <button
                    type="button"
                    className="font-semibold text-violet underline underline-offset-2 hover:text-indigo"
                    onClick={onOpenDegreePlan}
                  >
                    Open Degree Plan
                  </button>
                </>
              ) : null}
            </p>
          ) : null}

          <details className="group">
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm font-semibold text-violet marker:content-none hover:text-indigo [&::-webkit-details-marker]:hidden">
              <ChevronRight
                className="size-4 shrink-0 transition-transform group-open:rotate-90 motion-reduce:transition-none"
                aria-hidden
              />
              How LSE works out your degree class
            </summary>
            <div className="mt-2 space-y-3 pb-1 text-sm leading-relaxed text-muted">
              <p>
                <span className="tabular-nums text-night">{totalMarks}</span> marks in
                total. Your Year 1 average (best 6 marks) counts twice. In{" "}
                {laterYearsShort(scheme.years)}, each full unit counts twice and each
                half unit once.
              </p>
              <p>
                <a
                  href={scheme.url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-violet underline underline-offset-2 hover:text-indigo"
                >
                  Official scheme PDF
                </a>
              </p>
            </div>
          </details>

          {otherWarnings.length > 0 ? (
            <ul className="space-y-1.5 text-sm leading-snug text-muted">
              {otherWarnings.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          ) : null}
        </div>
      </section>

      {courses.length === 0 ? (
        <p className="rounded-[var(--radius)] border border-dashed border-line bg-surface p-5 text-center text-sm text-muted">
          Nothing here yet. Add courses in Degree Plan and they show up here on
          their own. Or type a code below to track a mark.
        </p>
      ) : (
        <div className="flex flex-col gap-2.5">
          {years.map((y) => {
            const rows = courses
              .filter((c) => c.year === y)
              .sort((a, b) => a.code.localeCompare(b.code));
            const yearEntered = rows.filter((c) => c.mark != null).length;
            return (
              <section
                key={y}
                className="overflow-hidden rounded-[var(--radius)] border border-line bg-surface"
              >
                <div className="flex items-center justify-between gap-3 border-b border-line bg-lilac-deep px-3 py-2 sm:px-4">
                  <h3 className="font-display text-base font-bold tracking-tight text-night">
                    {y === 1 && analysis.fya != null ? (
                      <>
                        Year 1
                        <span className="ml-2 font-data text-sm font-semibold text-indigo tabular-nums">
                          avg {Math.round(analysis.fya)}
                        </span>
                      </>
                    ) : (
                      <>Year {y}</>
                    )}
                  </h3>
                  <p className="shrink-0 font-data text-xs tabular-nums text-muted">
                    {yearEntered}/{rows.length} scored
                  </p>
                </div>
                {rows.length === 0 ? (
                  <p className="px-3 py-3 text-sm text-muted sm:px-4">
                    No courses planned for this year.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="grades-year-table w-full min-w-[36rem] table-fixed text-left text-sm">
                      <colgroup>
                        <col className="w-[6.25rem]" />
                        <col />
                        <col className="w-[4.5rem]" />
                        <col className="w-[4.5rem]" />
                        <col className="w-[5.25rem]" />
                      </colgroup>
                      <thead>
                        <tr className="border-b border-line text-xs font-semibold text-muted">
                          <th className="px-3 py-2 font-semibold sm:px-4">Code</th>
                          <th className="px-3 py-2 font-semibold">Course</th>
                          <th className="px-3 py-2 text-right font-semibold">
                            Units
                          </th>
                          <th
                            className="px-3 py-2 text-right font-semibold"
                            title={
                              y === 1
                                ? "Weight in the Year 1 average pool"
                                : "Classification marks (full unit = 2, half = 1)"
                            }
                          >
                            {y === 1 ? "Weight" : "Marks"}
                          </th>
                          <th className="px-3 py-2 text-right font-semibold sm:px-4">
                            Score
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((c) => {
                          const entry = byCode.get(c.code);
                          const classMarks = marksFor(c.units);
                          const usedInFya =
                            y === 1 && analysis.fyaMarks
                              ? analysis.fyaMarks.some(
                                  (m) => m.code === c.code && m.used,
                                )
                              : null;
                          return (
                            <tr
                              key={`${c.year}-${c.code}`}
                              className="border-b border-line last:border-0"
                            >
                              <td className="px-3 py-1.5 align-middle sm:px-4">
                                <span className="chip-code px-1.5 py-0.5 text-xs tabular">
                                  {c.code}
                                </span>
                              </td>
                              <td className="truncate px-3 py-1.5 align-middle text-text-2">
                                {entry?.title ?? "—"}
                                {usedInFya === false ? (
                                  <span className="ml-2 text-xs text-muted">
                                    not in best 6
                                  </span>
                                ) : null}
                              </td>
                              <td className="px-3 py-1.5 text-right align-middle tabular-nums text-muted">
                                {unitLabel(c.units)}
                              </td>
                              <td className="px-3 py-1.5 text-right align-middle font-data tabular-nums text-muted">
                                {classMarks || "—"}
                              </td>
                              <td className="px-3 py-1.5 text-right align-middle sm:px-4">
                                <input
                                  type="number"
                                  inputMode="decimal"
                                  min={0}
                                  max={100}
                                  step={0.5}
                                  className="mark-input"
                                  aria-label={`Mark for ${c.code}`}
                                  placeholder="—"
                                  value={c.mark ?? ""}
                                  disabled={classMarks === 0}
                                  onChange={(e) => {
                                    const parsed = parseMarkInput(e.target.value);
                                    if (e.target.value.trim() === "") {
                                      gradeActions.set(c.code, null);
                                      return;
                                    }
                                    if (parsed == null) return;
                                    gradeActions.set(c.code, parsed);
                                  }}
                                />
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      <form
        className="flex flex-col gap-3 rounded-[var(--radius)] border border-line bg-surface p-4 sm:max-w-xl"
        onSubmit={(e) => {
          e.preventDefault();
          const code = extraCode.trim().toUpperCase();
          if (!code) return;
          if (!isValidCourseCode(code)) {
            toast.error("Enter a valid course code");
            return;
          }
          setExtras((prev) => {
            const rest = prev.filter((x) => x.code !== code);
            return [...rest, { code, year: extraYear, units: extraUnits }];
          });
          setExtraCode("");
          toast.success(`Added ${code} to tracker`);
        }}
      >
        <p className="text-sm font-medium text-night">Add a course not in your plan</p>
        <div className="flex flex-wrap gap-2">
          <div className="flex flex-col gap-1">
            <label htmlFor="grades-extra-code" className="text-xs text-muted">
              Code
            </label>
            <input
              id="grades-extra-code"
              className="field-input w-36"
              value={extraCode}
              onChange={(e) => setExtraCode(e.target.value)}
              placeholder="e.g. EC201"
            />
          </div>
          <div className="flex flex-col gap-1">
            <span id="grades-extra-year-label" className="text-xs text-muted">
              Year
            </span>
            <MenuSelect
              id="grades-extra-year"
              labelledBy="grades-extra-year-label"
              className="w-28"
              value={extraYear}
              onChange={setExtraYear}
              options={years.map((y) => ({ value: y, label: String(y) }))}
            />
          </div>
          <div className="flex flex-col gap-1">
            <span id="grades-extra-units-label" className="text-xs text-muted">
              Units
            </span>
            <MenuSelect
              id="grades-extra-units"
              labelledBy="grades-extra-units-label"
              className="w-32"
              value={extraUnits}
              onChange={setExtraUnits}
              options={[
                { value: 1 as const, label: "1.0", description: "Full unit" },
                { value: 0.5 as const, label: "0.5", description: "Half unit" },
              ]}
            />
          </div>
          <div className="flex flex-col justify-end gap-1">
            <button type="submit" className="btn-dark px-4 text-sm">
              Add Row
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
