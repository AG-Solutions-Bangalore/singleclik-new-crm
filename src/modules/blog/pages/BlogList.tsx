import { Link, useNavigate } from "react-router-dom";
import { Pencil, Plus } from "lucide-react";
import Layout from "@/components/layout/Layout";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import type { DataTableColumn } from "@/components/ui/data-table";
import { PageHeader } from "@/components/ui/page-header";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { BASE_URL, imageUrl } from "@/lib/constants";
import { useBlogList, useUpdateBlogStatus } from "../hooks/useBlog";
import { blogCategoryNames, flagLabel, type BlogRow } from "../types/blog";

const BlogList = () => {
  const navigate = useNavigate();
  const { data, isLoading, error } = useBlogList();
  const statusMutation = useUpdateBlogStatus();

  const blogs = data?.data ?? [];

  const toggleStatus = (row: BlogRow) => {
    const next = row.blog_status === "Active" ? "Inactive" : "Active";
    statusMutation.mutate({ id: row.id, status: next });
  };

  const columns: DataTableColumn<BlogRow>[] = [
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
      key: "blog_banner_image",
      header: "Banner",
      sortable: false,
      searchable: false,
      render: (row) => (
        <img
          src={imageUrl(
            data?.image_url || `${BASE_URL}/assets/images/blog_images/`,
            "blog_images",
            row.blog_banner_image,
          )}
          alt={row.blog_banner_image_alt || row.blog_title || "Blog banner"}
          loading="lazy"
          className="h-11 w-16 rounded-lg border border-outline object-cover shadow-sm"
        />
      ),
      exportValue: (row) => row.blog_banner_image ?? "",
    },
    {
      key: "blog_title",
      header: "Blog",
      render: (row) => (
        <div className="flex max-w-sm flex-col">
          <span className="font-medium text-on-surface">{row.blog_title || "Untitled"}</span>
          {row.blog_slug ? (
            <span className="line-clamp-1 text-xs text-on-surface-variant">
              /{row.blog_slug}
            </span>
          ) : null}
        </div>
      ),
      exportValue: (row) => row.blog_title ?? "",
    },
    {
      key: "blog_categories_ids",
      header: "Categories",
      sortable: false,
      render: (row) => (
        <span className="line-clamp-2 text-body-md text-on-surface-variant">
          {blogCategoryNames(row)}
        </span>
      ),
      exportValue: (row) => blogCategoryNames(row),
    },
    {
      key: "blog_front",
      header: "Front",
      sortable: false,
      render: (row) => (
        <Badge variant={flagLabel(row.blog_front) === "Yes" ? "primary" : "muted"}>
          {flagLabel(row.blog_front)}
        </Badge>
      ),
      exportValue: (row) => flagLabel(row.blog_front),
    },
    {
      key: "blog_featured",
      header: "Featured",
      sortable: false,
      render: (row) => (
        <Badge variant={flagLabel(row.blog_featured) === "Yes" ? "accent" : "muted"}>
          {flagLabel(row.blog_featured)}
        </Badge>
      ),
      exportValue: (row) => flagLabel(row.blog_featured),
    },
    {
      key: "blog_status",
      header: "Status",
      render: (row) => (
        <div className="flex items-center gap-2">
          <Switch
            checked={row.blog_status === "Active"}
            disabled={statusMutation.isPending}
            onCheckedChange={() => toggleStatus(row)}
            aria-label={`Toggle status for ${row.blog_title || "blog"}`}
          />
          <StatusBadge status={row.blog_status} inactiveVariant="secondary" />
        </div>
      ),
      exportValue: (row) => row.blog_status ?? "",
    },
    {
      key: "id",
      header: "Action",
      sortable: false,
      searchable: false,
      hideable: false,
      render: (row) => (
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => navigate(`/edit-blog/${row.id}`)}
          title="Edit blog"
          aria-label="Edit blog"
          className="rounded-md hover:bg-primary-container hover:text-on-primary-container"
        >
          <Pencil className="size-4" />
        </Button>
      ),
      exportValue: () => "",
    },
  ];

  return (
    <Layout>
      <div className="flex flex-col gap-4 md:gap-5">
        <PageHeader
          title="Blogs"
          description={
            isLoading
              ? "Loading blogs…"
              : `${blogs.length} ${blogs.length === 1 ? "article" : "articles"} published from the CRM`
          }
          actions={
            <Button asChild size="sm">
              <Link to="/add-blog">
                <Plus /> Add Blog
              </Link>
            </Button>
          }
        />

        {error ? (
          <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
            Failed to load blogs. {error instanceof Error ? error.message : "Please check connection."}
          </div>
        ) : null}

        {isLoading ? (
          <div className="rounded-xl border border-outline bg-surface-container-lowest shadow-md">
            <Spinner className="py-16" />
          </div>
        ) : (
          <DataTable
            title={`All blogs · ${blogs.length} total`}
            description="Articles managed from this panel and rendered on the website."
            data={blogs}
            columns={columns}
            rowKey={(row) => row.id}
            disableDownload
            disablePrint
            searchPlaceholder="Search blogs…"
            emptyMessage="No blogs found."
          />
        )}
      </div>
    </Layout>
  );
};

export default BlogList;
