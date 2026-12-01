import type { ChangeEvent } from "react";
import { GripVertical, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { FaqSubFormState } from "../types/faq";

interface FaqSubEditorProps {
  subs: FaqSubFormState[];
  onChange: (
    index: number,
    field: keyof Omit<FaqSubFormState, "id">,
    value: string,
  ) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
  disabled?: boolean;
}

export function FaqSubEditor({
  subs,
  onChange,
  onAdd,
  onRemove,
  disabled = false,
}: FaqSubEditorProps) {
  const textChange =
    (index: number, field: keyof Omit<FaqSubFormState, "id">) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      onChange(index, field, event.target.value);
    };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-title-md font-semibold text-on-surface">Questions</h3>
          <p className="text-body-sm text-on-surface-variant">
            Add one or more question and answer pairs.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onAdd}
          disabled={disabled}
        >
          <Plus /> Add Question
        </Button>
      </div>

      {subs.map((sub, index) => (
        <div
          key={sub.id ?? `new-${index}`}
          className="rounded-xl border border-outline bg-surface-container-low p-4 shadow-sm"
        >
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-label-lg font-semibold text-on-surface">
              <GripVertical className="size-4 text-on-surface-variant" />
              Question {index + 1}
              {sub.id ? (
                <span className="rounded-full bg-surface-container-high px-2 py-0.5 text-label-sm text-on-surface-variant">
                  #{sub.id}
                </span>
              ) : null}
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => onRemove(index)}
              disabled={disabled}
              title="Remove question"
              aria-label={`Remove question ${index + 1}`}
              className="rounded-md text-error hover:bg-error-container hover:text-on-error-container"
            >
              <Trash2 className="size-4" />
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="space-y-2">
              <Label htmlFor={`sub-${index}-sort`}>Sort Order</Label>
              <Input
                id={`sub-${index}-sort`}
                type="text"
                inputMode="decimal"
                placeholder="e.g. 1 or 1.1"
                value={sub.faq_sort}
                onChange={textChange(index, "faq_sort")}
                disabled={disabled}
              />
            </div>

            <div className="space-y-2 md:col-span-3">
              <Label htmlFor={`sub-${index}-heading`}>Heading</Label>
              <Input
                id={`sub-${index}-heading`}
                value={sub.faq_heading}
                onChange={textChange(index, "faq_heading")}
                disabled={disabled}
              />
            </div>

            <div className="space-y-2 md:col-span-4">
              <Label htmlFor={`sub-${index}-que`}>
                Question <span className="text-error">*</span>
              </Label>
              <Input
                id={`sub-${index}-que`}
                value={sub.faq_que}
                onChange={textChange(index, "faq_que")}
                required
                disabled={disabled}
              />
            </div>

            <div className="space-y-2 md:col-span-4">
              <Label htmlFor={`sub-${index}-ans`}>
                Answer <span className="text-error">*</span>
              </Label>
              <Textarea
                id={`sub-${index}-ans`}
                value={sub.faq_ans}
                onChange={textChange(index, "faq_ans")}
                rows={3}
                required
                disabled={disabled}
              />
            </div>
          </div>
        </div>
      ))}

      {subs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-outline p-6 text-center text-body-sm text-on-surface-variant">
          No questions yet. Add at least one question to publish this FAQ.
        </div>
      ) : null}
    </div>
  );
}
