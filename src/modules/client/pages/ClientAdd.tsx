import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Layout from "@/components/layout/Layout";
import { FormActions } from "@/components/common/FormActions";
import { ImageUploadField } from "@/components/common/ImageUploadField";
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
import { useCreateClient } from "../hooks/useClient";
import { EMPTY_CLIENT_FORM, type ClientFormState } from "../types/client";

const ClientAdd = () => {
  const navigate = useNavigate();
  const createMutation = useCreateClient();
  const [form, setForm] = useState<ClientFormState>({ ...EMPTY_CLIENT_FORM });
  const [image, setImage] = useState<File | null>(null);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.clients_name.trim()) return toast.error("Please enter the client name");
    if (!image) return toast.error("Please choose a client logo");

    createMutation.mutate(
      { form, file: image },
      { onSuccess: () => navigate("/client-list") },
    );
  };

  return (
    <Layout>
      <div className="flex flex-col gap-4 md:gap-5">
        <PageHeader
          title="Add Client"
          description="Add a client logo to the public website."
          backTo="/client-list"
        />

        <Card>
          <CardHeader>
            <CardTitle>Client Details</CardTitle>
            <CardDescription>Name and logo are required.</CardDescription>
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
                    disabled={createMutation.isPending}
                  />
                </div>

                <ImageUploadField
                  id="clients_image"
                  label="Client Logo"
                  file={image}
                  onChange={setImage}
                  accept="image/webp,.webp"
                  hint="WebP format required (.webp). Transparent WebP recommended."
                  required
                  disabled={createMutation.isPending}
                />
              </div>

              <FormActions
                isPending={createMutation.isPending}
                pendingLabel="Creating…"
                submitLabel="Create Client"
                backTo="/client-list"
              />
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default ClientAdd;
