import { useEffect, useMemo } from "react";
import { ImagePlus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export interface ImageUploadFieldProps {
  id: string;
  label: string;
  file: File | null;
  onChange: (file: File | null) => void;
  currentSrc?: string | null;
  accept?: string;
  hint?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

export function ImageUploadField({
  id,
  label,
  file,
  onChange,
  currentSrc,
  accept = "image/*",
  hint = "PNG, JPG or WebP",
  required = false,
  disabled = false,
  className,
}: ImageUploadFieldProps) {
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const src = preview ?? currentSrc ?? null;

  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={id}>
        {label} {required ? <span className="text-error">*</span> : null}
      </Label>

      <div className="flex items-center gap-3">
        {src ? (
          <img
            src={src}
            alt={file ? file.name : label}
            className="size-16 shrink-0 rounded-lg border border-outline object-cover shadow-sm"
          />
        ) : null}

        <label
          htmlFor={id}
          className={cn(
            "flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-xl border border-dashed border-outline bg-surface-container-low px-4 py-3 transition-colors hover:border-primary hover:bg-surface",
            disabled && "pointer-events-none opacity-50",
          )}
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-container text-on-primary-container">
            <ImagePlus className="size-4" aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-label-md font-medium text-on-surface">
              {file ? file.name : currentSrc ? "Replace image" : "Choose an image"}
            </span>
            <span className="block text-body-md text-on-surface-variant">{hint}</span>
          </span>
        </label>
      </div>

      <Input
        id={id}
        type="file"
        accept={accept}
        className="hidden"
        disabled={disabled}
        onChange={(event) => onChange(event.target.files?.[0] ?? null)}
      />
    </div>
  );
}
