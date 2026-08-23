import { formatCurrency } from "@/lib/format";
import { categoryBadgeClass } from "@/lib/categoryColors";
import ManageCategoriesModal from "@/components/ManageCategoriesModal";

export type CategoryBreakdownItem = {
  id: string;
  name: string;
  color: string;
  isDefault: boolean;
  allocatedAmount: number;
  spent: number;
};

function ProgressBar({
  spent,
  allocated,
}: {
  spent: number;
  allocated: number;
}) {
  const ratio = allocated > 0 ? spent / allocated : 0;
  const percent = Math.min(100, Math.max(0, ratio * 100));
  const barColor =
    ratio > 1
      ? "bg-red-600 dark:bg-red-500"
      : ratio >= 0.9
        ? "bg-amber-500"
        : "bg-emerald-500";

  return (
    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-neutral-800">
      <div
        className={`h-full rounded-full ${barColor}`}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

export default function CategoryBreakdown({
  schoolYearId,
  categories,
  admin,
}: {
  schoolYearId: string;
  categories: CategoryBreakdownItem[];
  admin: boolean;
}) {
  return (
    <div className="mb-6">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-medium text-slate-900 dark:text-neutral-100">
          Budget categories
        </h2>
        {admin && (
          <ManageCategoriesModal
            schoolYearId={schoolYearId}
            categories={categories}
          />
        )}
      </div>
      {categories.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-neutral-400">
          No budget categories set up yet.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-3">
          {categories.map((c) => {
            const remaining = c.allocatedAmount - c.spent;
            return (
              <div
                key={c.id}
                className="rounded-lg border border-slate-200 bg-white p-2 shadow-sm sm:p-3 dark:border-neutral-800 dark:bg-neutral-900"
              >
                <span
                  className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs font-medium ${categoryBadgeClass(c.color)}`}
                >
                  {c.name}
                  {c.isDefault && <span className="opacity-70">· default</span>}
                </span>
                <p
                  className={`mt-1 text-sm font-semibold ${
                    remaining < 0
                      ? "text-red-600 dark:text-red-400"
                      : "text-slate-900 dark:text-neutral-100"
                  }`}
                >
                  {formatCurrency(remaining)}
                </p>
                <ProgressBar spent={c.spent} allocated={c.allocatedAmount} />
                <p className="mt-1 text-xs text-slate-500 dark:text-neutral-400">
                  {formatCurrency(c.spent)} of {formatCurrency(c.allocatedAmount)} spent
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
