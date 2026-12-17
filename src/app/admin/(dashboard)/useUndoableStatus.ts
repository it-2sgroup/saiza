"use client";

import { useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";
import { useToast } from "./ToastProvider";

type StatusAction<S extends string> = (ids: string[], status: S) => Promise<{ error: string | null }>;

const UNDO_WINDOW_MS = 6000;

/**
 * Reversible status changes without "Bạn có chắc?" dialogs: the rows change
 * at once (useOptimistic), the server is updated in the background, and a
 * toast offers "Hoàn tác" for a few seconds. If the server refuses, the
 * optimistic change falls away by itself and an error toast explains why.
 *
 * Deletes do NOT use this — they are permanent, so they stay confirmed.
 */
export function useUndoableStatus<Row extends { id: string; status: S }, S extends string>(
  rows: Row[],
  action: StatusAction<S>,
  labelOf: (status: S) => string,
) {
  const toast = useToast();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [optimisticRows, applyOptimistic] = useOptimistic(
    rows,
    (current: Row[], change: { ids: string[]; status: S }) =>
      current.map((r) => (change.ids.includes(r.id) ? { ...r, status: change.status } : r)),
  );

  function undo(previous: { id: string; status: S }[]) {
    startTransition(async () => {
      for (const p of previous) applyOptimistic({ ids: [p.id], status: p.status });
      // Rows may have started from different statuses (bulk change): put
      // each group back to where it was.
      const groups = new Map<S, string[]>();
      for (const p of previous) groups.set(p.status, [...(groups.get(p.status) ?? []), p.id]);
      const results = await Promise.all([...groups].map(([status, ids]) => action(ids, status)));
      const failed = results.find((r) => r.error);
      if (failed?.error) toast.error(failed.error);
      else toast.success("Đã hoàn tác.");
      router.refresh();
    });
  }

  function changeStatus(ids: string[], status: S, onDone?: () => void) {
    const previous = optimisticRows
      .filter((r) => ids.includes(r.id) && r.status !== status)
      .map((r) => ({ id: r.id, status: r.status }));
    if (previous.length === 0) return;
    startTransition(async () => {
      applyOptimistic({ ids: previous.map((p) => p.id), status });
      const result = await action(
        previous.map((p) => p.id),
        status,
      );
      if (result.error) {
        toast.error(result.error);
        return;
      }
      onDone?.();
      const what = previous.length === 1 ? "Đã chuyển" : `Đã chuyển ${previous.length} mục`;
      toast.success(`${what} sang “${labelOf(status)}”.`, {
        durationMs: UNDO_WINDOW_MS,
        action: { label: "Hoàn tác", onClick: () => undo(previous) },
      });
    });
  }

  return { rows: optimisticRows, changeStatus, pending };
}
