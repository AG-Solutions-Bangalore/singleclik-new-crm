import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Copy, Pencil, Plus } from "lucide-react";
import toast from "react-hot-toast";
import Layout from "@/components/layout/Layout";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import type { DataTableColumn } from "@/components/ui/data-table";
import { PageHeader } from "@/components/ui/page-header";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { BASE_URL, imageUrl } from "@/lib/constants";
import { useGalleryList, useUpdateGalleryStatus } from "../hooks/useGallery";
import type { GalleryRow } from "../types/gallery";

const GalleryList = () => {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<"all" | "active">("all");
  const { data, isLoading, error } = useGalleryList(filter === "active");
  const statusMutation = useUpdateGalleryStatus();

  const images = data?.data ?? [];

  const toggleStatus = (row: GalleryRow) => {
    const next = row.gallery_status === "Active" ? "Inactive" : "Active";
    statusMutation.mutate({ id: row.id, status: next });
  };

  const fullImageUrl = (row: GalleryRow) =>
    imageUrl(
      row.gallery_url || data?.image_url || `${BASE_URL}/assets/images/gallerys_images/`,
      "gallerys_images",
      row.gallery_image,
    );

  const copyImageUrl = async (row: GalleryRow) => {
    const url = fullImageUrl(row);
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Image URL copied");
    } catch {
      toast.error("Failed to copy image URL");
    }
  };

  const columns: DataTableColumn<GalleryRow>[] = [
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
      key: "gallery_image",
      header: "Image",
      sortable: false,
      searchable: false,
      render: (row) => (
        <img
          src={fullImageUrl(row)}
          alt={row.gallery_image || "Gallery image"}
          loading="lazy"
          className="h-14 w-20 rounded-lg border border-outline object-cover shadow-sm"
        />
      ),
      exportValue: (row) => row.gallery_image ?? "",
    },
    {
      key: "gallery_image_name",
      header: "File",
      render: (row) => (
        <span className="text-body-md text-on-surface">{row.gallery_image || "—"}</span>
      ),
      exportValue: (row) => row.gallery_image ?? "",
    },
    {
      key: "gallery_status",
      header: "Status",
      render: (row) => (
        <div className="flex items-center gap-2">
          <Switch
            checked={row.gallery_status === "Active"}
            disabled={statusMutation.isPending}
            onCheckedChange={() => toggleStatus(row)}
            aria-label={`Toggle status for ${row.gallery_image || "gallery image"}`}
          />
          <StatusBadge status={row.gallery_status} inactiveVariant="secondary" />
        </div>
      ),
      exportValue: (row) => row.gallery_status ?? "",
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
            onClick={() => void copyImageUrl(row)}
            disabled={!row.gallery_image}
            title="Copy image URL"
            aria-label="Copy image URL"
            className="rounded-md hover:bg-primary-container hover:text-on-primary-container"
          >
            <Copy className="size-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => navigate(`/edit-gallery/${row.id}`)}
            title="Edit gallery image"
            aria-label="Edit gallery image"
            className="rounded-md hover:bg-primary-container hover:text-on-primary-container"
          >
            <Pencil className="size-4" />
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
          title="Gallery"
          description={
            isLoading
              ? "Loading gallery…"
              : `${images.length} ${images.length === 1 ? "image" : "images"} in this view`
          }
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={filter}
                onValueChange={(value) => setFilter(value as "all" | "active")}
              >
                <SelectTrigger className="h-9 w-40 bg-surface" aria-label="Filter gallery">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All images</SelectItem>
                  <SelectItem value="active">Active only</SelectItem>
                </SelectContent>
              </Select>
              <Button asChild size="sm">
                <Link to="/add-gallery">
                  <Plus /> Add Image
                </Link>
              </Button>
            </div>
          }
        />

        {error ? (
          <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
            Failed to load gallery. {error instanceof Error ? error.message : "Please check connection."}
          </div>
        ) : null}

        {isLoading ? (
          <div className="rounded-xl border border-outline bg-surface-container-lowest shadow-md">
            <Spinner className="py-16" />
          </div>
        ) : (
          <DataTable
            title={`Gallery · ${images.length} total`}
            description="Images shown on the public website gallery."
            data={images}
            columns={columns}
            rowKey={(row) => row.id}
            disableDownload
            disablePrint
            searchPlaceholder="Search gallery…"
            emptyMessage={
              filter === "active" ? "No active gallery images found." : "No gallery images found."
            }
          />
        )}
      </div>
    </Layout>
  );
};

export default GalleryList;
