import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Layout from "@/components/layout/Layout";
import { FormActions } from "@/components/common/FormActions";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/ui/page-header";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FaqSubEditor } from "../components/FaqSubEditor";
import { useCreateFaq, usePageTwoOptions } from "../hooks/useFaq";
import {
  EMPTY_FAQ_FORM,
  EMPTY_FAQ_SUB,
  pageTwoName,
  pageTwoUrl,
  type FaqFormState,
  type FaqSubFormState,
} from "../types/faq";

const FaqAdd = () => {
  const navigate = useNavigate();
  const createMutation = useCreateFaq();
  const { data: pageOptions = [], isLoading: pagesLoading } = usePageTwoOptions();
  const [form, setForm] = useState<FaqFormState>({
    ...EMPTY_FAQ_FORM,
    subs: [{ ...EMPTY_FAQ_SUB }],
  });

  const updateSub = (
    index: number,
    field: keyof Omit<FaqSubFormState, "id">,
    value: string,
  ) => {
    setForm((prev) => ({
      ...prev,
      subs: prev.subs.map((sub, subIndex) =>
        subIndex === index ? { ...sub, [field]: value } : sub,
      ),
    }));
  };

  const addSub = () => {
    setForm((prev) => ({
      ...prev,
      subs: [
        ...prev.subs,
        { ...EMPTY_FAQ_SUB, faq_sort: String(prev.subs.length + 1) },
      ],
    }));
  };

  const removeSub = (index: number) => {
    setForm((prev) => ({
      ...prev,
      subs: prev.subs.filter((_sub, subIndex) => subIndex !== index),
    }));
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.faq_for) return toast.error("Please select the page");
    if (form.subs.length === 0) return toast.error("Please add at least one question");

    for (const [index, sub] of form.subs.entries()) {
      if (!sub.faq_que.trim()) return toast.error(`Question ${index + 1} is empty`);
      if (!sub.faq_ans.trim()) return toast.error(`Answer ${index + 1} is empty`);
    }

    createMutation.mutate(form, {
      onSuccess: () => navigate("/faq-list"),
    });
  };

  return (
    <Layout>
      <div className="flex flex-col gap-4 md:gap-5">
        <PageHeader
          title="Add FAQ"
          description="Create a question group for a public page."
          backTo="/faq-list"
        />

        <Card>
          <CardHeader>
            <CardTitle>FAQ Details</CardTitle>
            <CardDescription>Choose the page and add question and answer pairs.</CardDescription>
          </CardHeader>

          <CardContent>
            <form autoComplete="off" onSubmit={onSubmit}>
              <div className="mb-6 grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="faq_for">
                    Page <span className="text-error">*</span>
                  </Label>
                  <Select
                    value={form.faq_for}
                    onValueChange={(value) => setForm((prev) => ({ ...prev, faq_for: value }))}
                    disabled={createMutation.isPending || pagesLoading}
                  >
                    <SelectTrigger id="faq_for">
                      <SelectValue placeholder="Select page" />
                    </SelectTrigger>
                    <SelectContent>
                      {pageOptions.map((option) => {
                        const url = pageTwoUrl(option);
                        if (!url) return null;
                        return (
                          <SelectItem key={url} value={url}>
                            {pageTwoName(option)}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <FaqSubEditor
                subs={form.subs}
                onChange={updateSub}
                onAdd={addSub}
                onRemove={removeSub}
                disabled={createMutation.isPending}
              />

              <FormActions
                isPending={createMutation.isPending}
                pendingLabel="Creating…"
                submitLabel="Create FAQ"
                backTo="/faq-list"
              />
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default FaqAdd;
