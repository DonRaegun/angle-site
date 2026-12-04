import { statusLabels } from "@/lib/adminStatus";

const tone: Record<string, string> = {
  new: "bg-accent text-white",
  read: "border border-accent text-accent",
  reviewing: "border border-navy text-navy",
  sent: "bg-navy text-white",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`rounded px-2 py-0.5 text-sm font-bold ${tone[status] ?? "border border-line text-muted"}`}>
      {statusLabels[status] ?? status}
    </span>
  );
}
