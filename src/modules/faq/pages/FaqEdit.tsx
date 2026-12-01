import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import Layout from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/ui/page-header";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { FaqSubEditor } from "../components/FaqSubEditor";
import {
  useDeleteFaq,
  useDeleteFaqSub,
  useFaqDetail,
  usePageTwoOptions,
  useUpdateFaq,
} from "../hooks/useFaq";
import {
  EMPTY_FAQ_FORM,
  EMPTY_FAQ_SUB,
  pageTwoName,
  pageTwoUrl,
  type FaqFormState,
  type FaqSubFormState,
} from "../types/faq";

const FaqEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: detail, isLoading, error } = useFaqDetail(id);
  const { data: pageOptions = [] } = usePageTwoOptions();
  const updateMutation = useUpdateFaq();
  const deleteMutation = useDeleteFaq();
  const deleteSubMutation = useDeleteFaqSub();

  const [form, setForm] = useState<FaqFormState>({
    ...EMPTY_FAQ_FORM,
    subs: [{ ...EMPTY_FAQ_SUB }],
  });
  const [confirmFaqDelete, setConfirmFaqDelete] = useState(false);
  const [subDeleteTarget, setSubDeleteTarget] = useState<{
    index: number;
    sub: FaqSubFormState;
  } | null>(null);

  useEffect(() => {
    if (detail) {
      setForm(detail.data);
    }
  }, [detail]);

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
    const sub = form.subs[index];
    if (!sub) return;
    if (sub.id) {
      setSubDeleteTarget({ index, sub });
      return;
    }
    setForm((prev) => ({
      ...prev,
      subs: prev.subs.filter((_item, subIndex) => subIndex !== index),
    }));
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!id) return;
    if (!form.faq_for) return toast.error("Please select the page");
    if (form.subs.length === 0) return toast.error("Please add at least one question");

    for (const [index, sub] of form.subs.entries()) {
      if (!sub.faq_que.trim()) return toast.error(`Question ${index + 1} is empty`);
      if (!sub.faq_ans.trim()) return toast.error(`Answer ${index + 1} is empty`);
    }

    updateMutation.mutate(
      { id, form },
      { onSuccess: () => navigate("/faq-list") },
    );
  };

  const hasPageOption = pageOptions.some((option) => pageTwoUrl(option) === form.faq_for);

  return (
    <Layout>
      <div className="flex flex-col gap-4 md:gap-5">
        <PageHeader
          title="Edit FAQ"
          description="Update the page questions, ordering and visibility."
          backTo="/faq-list"
        />

        {error ? (
          <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
            Failed to load this FAQ. {error instanceof Error ? error.message : ""}
          </div>
        ) : null}

        {isLoading ? (
          <div className="rounded-xl border border-outline bg-surface-container-lowest shadow-md">
            <Spinner className="py-16" />
          </div>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>FAQ Details</CardTitle>
              <CardDescription>Editing a question updates it on the public page.</CardDescription>
            </CardHeader>

            <CardContent>
              <form autoComplete="off" onSubmit={onSubmit}>
                <div className="mb-6 grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="faq_for">
                      Page <span className="text-error">*</span>
                    </Label>
                    <Select
                      key={`faq-for-${form.faq_for || "empty"}-${pageOptions.length}`}
                      value={form.faq_for || undefined}
                      onValueChange={(value) => setForm((prev) => ({ ...prev, faq_for: value }))}
                      disabled={updateMutation.isPending}
                    >
                      <SelectTrigger id="faq_for">
                        <SelectValue placeholder="Select page" />
                      </SelectTrigger>
                      <SelectContent>
                        {!hasPageOption && form.faq_for ? (
                          <SelectItem value={form.faq_for}>{form.faq_for}</SelectItem>
                        ) : null}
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

                  <div className="space-y-2">
                    <Label htmlFor="faq_status">Status</Label>
                    <Select
                      key={`faq-status-${form.faq_status}`}
                      value={form.faq_status || undefined}
                      onValueChange={(value) => setForm((prev) => ({ ...prev, faq_status: value }))}
                      disabled={updateMutation.isPending}
                    >
                      <SelectTrigger id="faq_status">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Active">Active</SelectItem>
                        <SelectItem value="Inactive">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <FaqSubEditor
                  subs={form.subs}
                  onChange={updateSub}
                  onAdd={addSub}
                  onRemove={removeSub}
                  disabled={updateMutation.isPending || deleteSubMutation.isPending}
                />

                <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                  <Button
                    type="submit"
                    disabled={updateMutation.isPending || deleteMutation.isPending}
                  >
                    {updateMutation.isPending ? "Updating…" : "Update FAQ"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setConfirmFaqDelete(true)}
                    disabled={updateMutation.isPending || deleteMutation.isPending}
                    className="text-error hover:bg-error-container hover:text-on-error-container"
                  >
                    Delete FAQ
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate("/faq-list")}
                    disabled={updateMutation.isPending}
                  >
                    Back
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <ConfirmDialog
          open={Boolean(subDeleteTarget)}
          onOpenChange={(open) => {
            if (!open) setSubDeleteTarget(null);
          }}
          title="Delete question?"
          description={
            subDeleteTarget?.sub.faq_que
              ? `"${subDeleteTarget.sub.faq_que}" will be permanently removed.`
              : undefined
          }
          confirmLabel="Delete Question"
          loading={deleteSubMutation.isPending}
          onConfirm={() => {
            if (!subDeleteTarget?.sub.id) return;
            const subId = subDeleteTarget.sub.id;
            deleteSubMutation.mutate(subId, {
              onSuccess: () => {
                setForm((prev) => ({
                  ...prev,
                  subs: prev.subs.filter((sub) => sub.id !== subId),
                }));
                setSubDeleteTarget(null);
              },
            });
          }}
        />

        <ConfirmDialog
          open={confirmFaqDelete}
          onOpenChange={setConfirmFaqDelete}
          title="Delete FAQ?"
          description="The FAQ and all of its questions will be permanently removed."
          confirmLabel="Delete FAQ"
          loading={deleteMutation.isPending}
          onConfirm={() => {
            if (!id) return;
            deleteMutation.mutate(id, {
              onSuccess: () => {
                setConfirmFaqDelete(false);
                navigate("/faq-list");
              },
            });
          }}
        />
      </div>
    </Layout>
  );
};

export default FaqEdit;
