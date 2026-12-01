import { Link, useNavigate } from "react-router-dom";
import { Pencil, Plus } from "lucide-react";
import Layout from "@/components/layout/Layout";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import type { DataTableColumn } from "@/components/ui/data-table";
import { PageHeader } from "@/components/ui/page-header";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { BASE_URL, imageUrl } from "@/lib/constants";
import { useClientList, useUpdateClientStatus } from "../hooks/useClient";
import type { ClientRow } from "../types/client";

const ClientList = () => {
  const navigate = useNavigate();
  const { data, isLoading, error } = useClientList();
  const statusMutation = useUpdateClientStatus();

  const clients = data?.data ?? [];

  const toggleStatus = (row: ClientRow) => {
    const next = row.clients_status === "Active" ? "Inactive" : "Active";
    statusMutation.mutate({ id: row.id, status: next });
  };

  const columns: DataTableColumn<ClientRow>[] = [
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
      key: "clients_name",
      header: "Client",
      render: (row) => (
        <div className="flex items-center gap-3">
          <img
            src={imageUrl(
              data?.image_url || `${BASE_URL}/assets/images/client_images/`,
              "client_images",
              row.clients_image,
            )}
            alt={row.clients_name || "Client"}
            loading="lazy"
            className="h-10 w-16 rounded-md border border-outline bg-white object-contain p-1 shadow-sm"
          />
          <span className="font-semibold text-on-surface">{row.clients_name || "—"}</span>
        </div>
      ),
      exportValue: (row) => row.clients_name ?? "",
    },
    {
      key: "clients_status",
      header: "Status",
      render: (row) => (
        <div className="flex items-center gap-2">
          <Switch
            checked={row.clients_status === "Active"}
            disabled={statusMutation.isPending}
            onCheckedChange={() => toggleStatus(row)}
            aria-label={`Toggle status for ${row.clients_name || "client"}`}
          />
          <StatusBadge status={row.clients_status} inactiveVariant="secondary" />
        </div>
      ),
      exportValue: (row) => row.clients_status ?? "",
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
          onClick={() => navigate(`/edit-client/${row.id}`)}
          title="Edit client"
          aria-label="Edit client"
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
          title="Clients"
          description={
            isLoading
              ? "Loading clients…"
              : `${clients.length} ${clients.length === 1 ? "client" : "clients"} in this view`
          }
          actions={
            <Button asChild size="sm">
              <Link to="/add-client">
                <Plus /> Add Client
              </Link>
            </Button>
          }
        />

        {error ? (
          <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
            Failed to load clients. {error instanceof Error ? error.message : "Please check connection."}
          </div>
        ) : null}

        {isLoading ? (
          <div className="rounded-xl border border-outline bg-surface-container-lowest shadow-md">
            <Spinner className="py-16" />
          </div>
        ) : (
          <DataTable
            title={`Clients · ${clients.length} total`}
            description="Logos displayed in the clients strip on the public website."
            data={clients}
            columns={columns}
            rowKey={(row) => row.id}
            disableDownload
            disablePrint
            searchPlaceholder="Search clients…"
            emptyMessage="No clients found."
          />
        )}
      </div>
    </Layout>
  );
};

export default ClientList;
