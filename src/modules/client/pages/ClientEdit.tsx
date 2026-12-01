import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import Layout from "@/components/layout/Layout";
import { ImageUploadField } from "@/components/common/ImageUploadField";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
import { BASE_URL, imageUrl } from "@/lib/constants";
import { useClientDetail, useUpdateClient } from "../hooks/useClient";
import { EMPTY_CLIENT_FORM, type ClientFormState } from "../types/client";

const ClientEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: detail, isLoading, error } = useClientDetail(id);
  const updateMutation = useUpdateClient();

  const [form, setForm] = useState<ClientFormState>({ ...EMPTY_CLIENT_FORM });
  const [image, setImage] = useState<File | null>(null);

  useEffect(() => {
    if (detail) {
      setForm(detail.data);
      setImage(null);
    }
  }, [detail]);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!id) return;
    if (!form.clients_name.trim()) return toast.error("Please enter the client name");

    updateMutation.mutate(
      { id, form, file: image },
      { onSuccess: () => navigate("/client-list") },
    );
  };

  const currentImage = detail?.row.clients_image
    ? imageUrl(
        detail.image_url || `${BASE_URL}/assets/images/client_images/`,
        "client_images",
        detail.row.clients_image,
      )
    : null;

  return (
    <Layout>
      <div className="flex flex-col gap-4 md:gap-5">
        <PageHeader
          title="Edit Client"
          description="Update the client name, logo or visibility."
          backTo="/client-list"
        />

        {error ? (
          <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
            Failed to load this client. {error instanceof Error ? error.message : ""}
          </div>
        ) : null}

        {isLoading ? (
          <div className="rounded-xl border border-outline bg-surface-container-lowest shadow-md">
            <Spinner className="py-16" />
          </div>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Client Details</CardTitle>
              <CardDescription>Leave the logo empty to keep the current image.</CardDescription>
            </CardHeader>

            <CardContent>
              <form autoComplete="off" onSubmit={onSubmit}>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="clients_name">
                      Client Name <span className="text-error">*</span>
                    </Label>
                    <Input
                      id="clients_name"
                      name="clients_name"
                      value={form.clients_name}
                      onChange={(event: ChangeEvent<HTMLInputElement>) =>
                        setForm((prev) => ({ ...prev, clients_name: event.target.value }))
                      }
                      required
                      disabled={updateMutation.isPending}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="clients_status">Status</Label>
                    <Select
                      key={`clients-status-${form.clients_status}`}
                      value={form.clients_status || undefined}
                      onValueChange={(value) =>
                        setForm((prev) => ({ ...prev, clients_status: value }))
                      }
                      disabled={updateMutation.isPending}
                    >
                      <SelectTrigger id="clients_status">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Active">Active</SelectItem>
                        <SelectItem value="Inactive">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <ImageUploadField
                    id="clients_image"
                    label="Client Logo"
                    file={image}
                    onChange={setImage}
                    currentSrc={currentImage}
                    accept="image/webp,.webp"
                    hint="WebP format required (.webp). Leave empty to keep the current logo."
                    disabled={updateMutation.isPending}
                  />
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                  <Button type="submit" disabled={updateMutation.isPending}>
                    {updateMutation.isPending ? "Updating…" : "Update Client"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate("/client-list")}
                    disabled={updateMutation.isPending}
                  >
                    Back
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
};

export default ClientEdit;
