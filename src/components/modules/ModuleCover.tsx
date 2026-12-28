import Image from "next/image";
import { MODULES, MODULE_CATEGORIES } from "@/config/modules";
import { getModuleImage } from "@/config/module-images";
import { cn } from "@/lib/utils";

interface ModuleCoverProps {
  moduleKey: string;
  className?: string;
  compact?: boolean;
}

/**
 * Bandeau visuel réutilisable pour les modules disposant déjà de leur propre
 * interface métier (foncier, finance, etc.).
 */
export function ModuleCover({ moduleKey, className, compact = false }: ModuleCoverProps) {
  const mod = MODULES.find((m) => m.key === moduleKey);
  const category = MODULE_CATEGORIES.find((c) => c.key === mod?.category);

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-900",
        compact ? "h-28" : "h-36 sm:h-44",
        className
      )}
    >
      <Image
        src={getModuleImage(moduleKey)}
        alt={mod?.name || "Module REOS ONE"}
        fill
        priority
        sizes="(max-width: 1024px) 100vw, 1100px"
        className="object-cover opacity-75"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/45 to-transparent" />
      <div className="absolute inset-0 flex items-end justify-between gap-4 p-4 sm:p-5">
        <div>
          {category && (
            <span className="inline-flex rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-white backdrop-blur-sm">
              {category.label}
            </span>
          )}
          {mod && (
            <p className="mt-1.5 text-lg font-semibold text-white sm:text-xl">{mod.name}</p>
          )}
        </div>
        <span className="hidden rounded-full bg-amber-400/95 px-3 py-1 text-xs font-semibold text-slate-950 sm:inline-flex">
          REOS ONE
        </span>
      </div>
    </div>
  );
}
