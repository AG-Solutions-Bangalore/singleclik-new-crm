import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Pencil, Plus, Trash2 } from "lucide-react";
import Layout from "@/components/layout/Layout";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DataTable } from "@/components/ui/data-table";
import type { DataTableColumn } from "@/components/ui/data-table";
import { PageHeader } from "@/components/ui/page-header";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import {
  useDeleteFaq,
  useFaqList,
  usePageTwoOptions,
  useUpdateFaqStatus,
} from "../hooks/useFaq";
import { pageTwoName, pageTwoUrl, type FaqRow, type PageTwoOption } from "../types/faq";

function pageLabel(value: string | null | undefined, pages: PageTwoOption[]) {
  if (!value) return "—";
  const match = pages.find((page) => pageTwoUrl(page) === value);
  return match ? pageTwoName(match) : value;
}

const FaqList = () => {
  const navigate = useNavigate();
  const { data: faqs = [], isLoading, error } = useFaqList();
  const { data: pageOptions = [] } = usePageTwoOptions();
  const statusMutation = useUpdateFaqStatus();
  const deleteMutation = useDeleteFaq();
  const [deleteTarget, setDeleteTarget] = useState<FaqRow | null>(null);

  const toggleStatus = (row: FaqRow) => {
    const next = row.faq_status === "Active" ? "Inactive" : "Active";
    statusMutation.mutate({ id: row.id, status: next });
  };

  const columns: DataTableColumn<FaqRow>[] = [
    {
      key: "slNo",
      header: "SL No",
      sortable: false,
      searchable: false,
      hideable: false,
      render: (_row, index) => (
        <span className="text-on-surface-variant tabular-nums">{index + 1}</span>
      ),
    },
    {
      key: "faq_for",
      header: "Page",
      render: (row) => (
        <span className="rounded-full bg-surface-container-high px-2.5 py-1 text-label-md text-on-surface-variant">
          {pageLabel(row.faq_for, pageOptions)}
        </span>
      ),
      exportValue: (row) => row.faq_for ?? "",
    },
    {
      key: "subs",
      header: "Questions",
      sortable: false,
      searchable: false,
      render: (row) => {
        const first = row.subs?.[0]?.faq_que;
        const count = row.subs?.length;
        return (
          <div className="max-w-md">
            <p className="truncate text-body-sm font-medium text-on-surface">
              {first || "Open FAQ to view questions"}
            </p>
            {typeof count === "number" ? (
              <p className="text-label-sm text-on-surface-variant">
                {count} {count === 1 ? "question" : "questions"}
              </p>
            ) : null}
          </div>
        );
      },
      exportValue: (row) => row.subs?.[0]?.faq_que ?? "",
    },
    {
      key: "faq_status",
      header: "Status",
      render: (row) => (
        <div className="flex items-center gap-2">
          <Switch
            checked={row.faq_status === "Active"}
            disabled={statusMutation.isPending}
            onCheckedChange={() => toggleStatus(row)}
            aria-label={`Toggle status for ${row.faq_for || "FAQ"}`}
          />
          <StatusBadge status={row.faq_status} inactiveVariant="secondary" />
        </div>
      ),
      exportValue: (row) => row.faq_status ?? "",
    },
    {
      key: "id",
      header: "Action",
      sortable: false,
      searchable: false,
      hideable: false,
      render: (row) => (
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => navigate(`/edit-faq/${row.id}`)}
            title="Edit FAQ"
            aria-label="Edit FAQ"
            className="rounded-md hover:bg-primary-container hover:text-on-primary-container"
          >
            <Pencil className="size-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setDeleteTarget(row)}
            title="Delete FAQ"
            aria-label="Delete FAQ"
            className="rounded-md text-error hover:bg-error-container hover:text-on-error-container"
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      ),
      exportValue: () => "",
    },
  ];

  return (
    <Layout>
      <div className="flex flex-col gap-4 md:gap-5">
        <PageHeader
          title="FAQ"
          description={
            isLoading
              ? "Loading FAQs…"
              : `${faqs.length} ${faqs.length === 1 ? "FAQ group" : "FAQ groups"} on record`
          }
          actions={
            <Button asChild size="sm">
              <Link to="/add-faq">
                <Plus /> Add FAQ
              </Link>
            </Button>
          }
        />

        {error ? (
          <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
            Failed to load FAQs. {error instanceof Error ? error.message : "Please check connection."}
          </div>
        ) : null}

        {isLoading ? (
          <div className="rounded-xl border border-outline bg-surface-container-lowest shadow-md">
            <Spinner className="py-16" />
          </div>
        ) : (
          <DataTable
            title={`FAQ · ${faqs.length} total`}
            description="Question groups shown on the public pages."
            data={faqs}
            columns={columns}
            rowKey={(row) => row.id}
            disableDownload
            disablePrint
            searchPlaceholder="Search FAQs…"
            emptyMessage="No FAQs found."
          />
        )}

        <ConfirmDialog
          open={Boolean(deleteTarget)}
          onOpenChange={(open) => {
            if (!open) setDeleteTarget(null);
          }}
          title="Delete FAQ?"
          description={
            deleteTarget
              ? `The FAQ for "${pageLabel(deleteTarget.faq_for, pageOptions)}" and all of its questions will be removed.`
              : undefined
          }
          confirmLabel="Delete"
          loading={deleteMutation.isPending}
          onConfirm={() => {
            if (!deleteTarget) return;
            deleteMutation.mutate(deleteTarget.id, {
              onSuccess: () => setDeleteTarget(null),
            });
          }}
        />
      </div>
    </Layout>
  );
};

export default FaqList;
