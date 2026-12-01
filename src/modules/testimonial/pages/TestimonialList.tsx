import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Pencil, Plus, Star, Trash2 } from "lucide-react";
import Layout from "@/components/layout/Layout";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DataTable } from "@/components/ui/data-table";
import type { DataTableColumn } from "@/components/ui/data-table";
import { PageHeader } from "@/components/ui/page-header";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { BASE_URL, imageUrl } from "@/lib/constants";
import {
  useDeleteTestimonial,
  usePageOneOptions,
  useTestimonialList,
  useUpdateTestimonialStatus,
} from "../hooks/useTestimonial";
import type { PageOneOption, TestimonialRow } from "../types/testimonial";

function pageLabel(value: string | null | undefined, pages: PageOneOption[]) {
  if (!value) return "—";
  return pages.find((page) => page.page_url === value)?.page_name ?? value;
}

function RatingStars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`Rating ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          className={
            value <= rating
              ? "size-4 fill-amber-400 text-amber-400"
              : "size-4 text-outline"
          }
        />
      ))}
    </div>
  );
}

const TestimonialList = () => {
  const navigate = useNavigate();
  const { data, isLoading, error } = useTestimonialList();
  const { data: pageOptions = [] } = usePageOneOptions();
  const statusMutation = useUpdateTestimonialStatus();
  const deleteMutation = useDeleteTestimonial();
  const [deleteTarget, setDeleteTarget] = useState<TestimonialRow | null>(null);

  const testimonials = data?.data ?? [];

  const toggleStatus = (row: TestimonialRow) => {
    const next = row.testimonial_status === "Active" ? "Inactive" : "Active";
    statusMutation.mutate({ id: row.id, status: next });
  };

  const columns: DataTableColumn<TestimonialRow>[] = [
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
      key: "testimonial_client_name",
      header: "Client",
      render: (row) => (
        <div className="flex items-center gap-3">
          <img
            src={imageUrl(
              data?.image_url || `${BASE_URL}/assets/images/testimonial_images/`,
              "testimonial_images",
              row.testimonial_client_image,
            )}
            alt={row.testimonial_client_name || "Client"}
            loading="lazy"
            className="size-10 rounded-full border border-outline object-cover shadow-sm"
          />
          <div className="min-w-0">
            <p className="truncate text-body-md font-semibold text-on-surface">
              {row.testimonial_client_name || "—"}
            </p>
            <p className="truncate text-body-sm text-on-surface-variant">
              {row.testimonial_occupation || "No occupation"}
            </p>
          </div>
        </div>
      ),
      exportValue: (row) => row.testimonial_client_name ?? "",
    },
    {
      key: "testimonial_for",
      header: "Page",
      render: (row) => (
        <span className="rounded-full bg-surface-container-high px-2.5 py-1 text-label-md text-on-surface-variant">
          {pageLabel(row.testimonial_for, pageOptions)}
        </span>
      ),
      exportValue: (row) => pageLabel(row.testimonial_for, pageOptions),
    },
    {
      key: "testimonial_description",
      header: "Testimonial",
      render: (row) => (
        <p className="line-clamp-2 max-w-md text-body-sm text-on-surface-variant">
          {row.testimonial_description || "—"}
        </p>
      ),
      exportValue: (row) => row.testimonial_description ?? "",
    },
    {
      key: "testimonial_rating",
      header: "Rating",
      render: (row) => <RatingStars rating={Number(row.testimonial_rating) || 0} />,
      exportValue: (row) => String(row.testimonial_rating ?? ""),
    },
    {
      key: "testimonial_status",
      header: "Status",
      render: (row) => (
        <div className="flex items-center gap-2">
          <Switch
            checked={row.testimonial_status === "Active"}
            disabled={statusMutation.isPending}
            onCheckedChange={() => toggleStatus(row)}
            aria-label={`Toggle status for ${row.testimonial_client_name || "testimonial"}`}
          />
          <StatusBadge status={row.testimonial_status} inactiveVariant="secondary" />
        </div>
      ),
      exportValue: (row) => row.testimonial_status ?? "",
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
            onClick={() => navigate(`/edit-testimonial/${row.id}`)}
            title="Edit testimonial"
            aria-label="Edit testimonial"
            className="rounded-md hover:bg-primary-container hover:text-on-primary-container"
          >
            <Pencil className="size-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setDeleteTarget(row)}
            title="Delete testimonial"
            aria-label="Delete testimonial"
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
          title="Testimonials"
          description={
            isLoading
              ? "Loading testimonials…"
              : `${testimonials.length} ${testimonials.length === 1 ? "testimonial" : "testimonials"} on record`
          }
          actions={
            <Button asChild size="sm">
              <Link to="/add-testimonial">
                <Plus /> Add Testimonial
              </Link>
            </Button>
          }
        />

        {error ? (
          <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
            Failed to load testimonials. {error instanceof Error ? error.message : "Please check connection."}
          </div>
        ) : null}

        {isLoading ? (
          <div className="rounded-xl border border-outline bg-surface-container-lowest shadow-md">
            <Spinner className="py-16" />
          </div>
        ) : (
          <DataTable
            title={`Testimonials · ${testimonials.length} total`}
            description="Client feedback shown across the public website."
            data={testimonials}
            columns={columns}
            rowKey={(row) => row.id}
            disableDownload
            disablePrint
            searchPlaceholder="Search testimonials…"
            emptyMessage="No testimonials found."
          />
        )}

        <ConfirmDialog
          open={Boolean(deleteTarget)}
          onOpenChange={(open) => {
            if (!open) setDeleteTarget(null);
          }}
          title="Delete testimonial?"
          description={
            deleteTarget
              ? `"${deleteTarget.testimonial_client_name || "This testimonial"}" will be permanently removed.`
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

export default TestimonialList;
