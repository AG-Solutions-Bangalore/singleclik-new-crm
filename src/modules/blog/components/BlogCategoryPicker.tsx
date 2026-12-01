import { ChevronDown, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { BlogCategoryOption } from "../types/blog";

interface BlogCategoryPickerProps {
  options: BlogCategoryOption[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  loading?: boolean;
}

export function BlogCategoryPicker({
  options,
  value,
  onChange,
  disabled = false,
  loading = false,
}: BlogCategoryPickerProps) {
  const selectedIds = value
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);
  const selected = options.filter((option) => selectedIds.includes(String(option.id)));

  const toggle = (id: number) => {
    const key = String(id);
    const next = selectedIds.includes(key)
      ? selectedIds.filter((item) => item !== key)
      : [...selectedIds, key];
    onChange(next.join(","));
  };

  return (
    <div className="space-y-2">
      <Popover>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            role="combobox"
            disabled={disabled || loading}
            className="w-full justify-between font-normal"
          >
            <span className="truncate text-left">
              {loading
                ? "Loading categories…"
                : selected.length > 0
                  ? `${selected.length} categor${selected.length === 1 ? "y" : "ies"} selected`
                  : "Select categories"}
            </span>
            <ChevronDown className="size-4 shrink-0 text-on-surface-variant" />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-(--radix-popover-trigger-width) p-2">
          <div className="max-h-64 space-y-1 overflow-y-auto">
            {options.length === 0 ? (
              <p className="px-2 py-3 text-body-md text-on-surface-variant">
                No categories available.
              </p>
            ) : (
              options.map((option) => (
                <label
                  key={option.id}
                  className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-body-md hover:bg-surface-container-low"
                >
                  <Checkbox
                    checked={selectedIds.includes(String(option.id))}
                    onCheckedChange={() => toggle(option.id)}
                  />
                  <span className="truncate">{option.category}</span>
                </label>
              ))
            )}
          </div>
        </PopoverContent>
      </Popover>

      {selected.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {selected.map((option) => (
            <Badge key={option.id} variant="secondary" className="gap-1">
              {option.category}
              <button
                type="button"
                aria-label={`Remove ${option.category}`}
                className="cursor-pointer"
                onClick={() => toggle(option.id)}
              >
                <X className="size-3" />
              </button>
            </Badge>
          ))}
        </div>
      ) : null}
    </div>
  );
}
