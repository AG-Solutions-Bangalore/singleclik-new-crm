import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { CKEditor4Config, CKEditor4Instance, CKEditor4Static } from "@/types/ckeditor4";

const CKEDITOR_SCRIPT_ID = "ckeditor4-cdn-script";
const CKEDITOR_SCRIPT_URL = "https://cdn.ckeditor.com/4.22.1/full/ckeditor.js";

let ckeditorLoader: Promise<CKEditor4Static> | null = null;

function loadCKEditor(): Promise<CKEditor4Static> {
  if (window.CKEDITOR) return Promise.resolve(window.CKEDITOR);
  if (ckeditorLoader) return ckeditorLoader;

  ckeditorLoader = new Promise((resolve, reject) => {
    const resolveFromWindow = () => {
      if (window.CKEDITOR) {
        resolve(window.CKEDITOR);
      } else {
        ckeditorLoader = null;
        reject(new Error("CKEditor 4 failed to initialise."));
      }
    };

    const handleError = () => {
      ckeditorLoader = null;
      reject(new Error("CKEditor 4 failed to load."));
    };

    const existing = document.getElementById(CKEDITOR_SCRIPT_ID) as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener("load", resolveFromWindow, { once: true });
      existing.addEventListener("error", handleError, { once: true });
      if (window.CKEDITOR) resolveFromWindow();
      return;
    }

    const script = document.createElement("script");
    script.id = CKEDITOR_SCRIPT_ID;
    script.src = CKEDITOR_SCRIPT_URL;
    script.async = true;
    script.onload = resolveFromWindow;
    script.onerror = handleError;
    document.head.appendChild(script);
  });

  return ckeditorLoader;
}

const toolbar: CKEditor4Config["toolbar"] = [
  { name: "basicstyles", items: ["Bold", "Italic", "Strike", "RemoveFormat"] },
  { name: "paragraph", items: ["NumberedList", "BulletedList", "-", "Outdent", "Indent"] },
  { name: "links", items: ["Link", "Unlink"] },
  { name: "insert", items: ["Image", "Table", "HorizontalRule"] },
  { name: "styles", items: ["Styles", "Format"] },
  { name: "tools", items: ["Maximize"] },
];

export interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  disabled?: boolean;
  height?: number;
  className?: string;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder,
  disabled = false,
  height = 320,
  className,
}: RichTextEditorProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<CKEditor4Instance | null>(null);
  const valueRef = useRef(value);
  const disabledRef = useRef(disabled);
  const onChangeRef = useRef(onChange);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  useEffect(() => {
    disabledRef.current = disabled;
  }, [disabled]);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let cancelled = false;
    const textarea = document.createElement("textarea");
    textarea.value = valueRef.current || "";
    host.appendChild(textarea);

    loadCKEditor()
      .then((CKEDITOR) => {
        if (cancelled) return;

        const config: CKEditor4Config = {
          versionCheck: false,
          height,
          toolbar,
          removePlugins: "elementspath",
          resizeEnabled: false,
          on: {
            instanceReady: (event) => {
              const editor = event.editor;
              if (valueRef.current) editor.setData(valueRef.current);
              if (disabledRef.current) editor.setReadOnly(true);
              if (!cancelled) setStatus("ready");
            },
          },
        };

        const editor = CKEDITOR.replace(textarea, config);
        editorRef.current = editor;

        editor.on("change", () => {
          const html = editor.getData();
          if (html !== valueRef.current) {
            valueRef.current = html;
            onChangeRef.current(html);
          }
        });
      })
      .catch((err) => {
        console.error("CKEditor 4 failed to load:", err);
        if (!cancelled) setStatus("error");
      });

    return () => {
      cancelled = true;
      const editor = editorRef.current;
      editorRef.current = null;
      if (editor) {
        try {
          editor.destroy(true);
        } catch {
          // CKEditor may already be detached when the route changes quickly.
        }
      }
      host.innerHTML = "";
    };
  }, [height]);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor || status !== "ready") return;
    try {
      if (editor.getData() !== value) {
        editor.setData(value || "");
      }
    } catch {
      // Ignore sync errors while the editor is being destroyed.
    }
  }, [value, status]);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor || status !== "ready") return;
    try {
      editor.setReadOnly(disabled);
    } catch {
      // Ignore when the editor instance is no longer available.
    }
  }, [disabled, status]);

  return (
    <div className={cn("ckeditor4-shell", className)}>
      <div ref={hostRef} className={cn(status === "error" && "hidden")} />
      {status === "loading" ? (
        <div className="flex min-h-40 items-center justify-center rounded-default border border-outline bg-surface-container-low text-body-md text-on-surface-variant">
          Loading editor…
        </div>
      ) : null}
      {status === "error" ? (
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          rows={10}
          className="w-full rounded-default border border-outline bg-surface-container-low px-3 py-2 text-body-md text-on-surface shadow-xs transition-colors outline-none placeholder:text-on-surface-variant hover:border-outline-variant focus:border-primary focus:shadow-focus-ring disabled:cursor-not-allowed disabled:opacity-50"
        />
      ) : null}
    </div>
  );
}
