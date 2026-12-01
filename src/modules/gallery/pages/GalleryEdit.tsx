import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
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
import { useGalleryDetail, useUpdateGallery } from "../hooks/useGallery";
import { EMPTY_GALLERY_FORM, type GalleryFormState } from "../types/gallery";

const GalleryEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: detail, isLoading, error } = useGalleryDetail(id);
  const updateMutation = useUpdateGallery();

  const [form, setForm] = useState<GalleryFormState>({ ...EMPTY_GALLERY_FORM });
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
    updateMutation.mutate(
      { id, form, file: image },
      { onSuccess: () => navigate("/gallery-list") },
    );
  };

  const currentImage = detail?.row.gallery_image
    ? imageUrl(
        detail.row.gallery_url ||
          detail.image_url ||
          `${BASE_URL}/assets/images/gallerys_images/`,
        "gallerys_images",
        detail.row.gallery_image,
      )
    : null;

  return (
    <Layout>
      <div className="flex flex-col gap-4 md:gap-5">
        <PageHeader
          title="Edit Gallery Image"
          description="Replace the image or change its visibility."
          backTo="/gallery-list"
        />

        {error ? (
          <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
            Failed to load this gallery image. {error instanceof Error ? error.message : ""}
          </div>
        ) : null}

        {isLoading ? (
          <div className="rounded-xl border border-outline bg-surface-container-lowest shadow-md">
            <Spinner className="py-16" />
          </div>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Gallery Image</CardTitle>
              <CardDescription>Leave the file empty to keep the current image.</CardDescription>
            </CardHeader>

            <CardContent>
              <form autoComplete="off" onSubmit={onSubmit}>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <ImageUploadField
                    id="gallery_image"
                    label="Image"
                    file={image}
                    onChange={setImage}
                    currentSrc={currentImage}
                    accept="image/webp,.webp"
                    hint="WebP format required (.webp). Leave empty to keep the current image."
                    disabled={updateMutation.isPending}
                  />

                  <div className="space-y-2">
                    <Label htmlFor="gallery_status">Status</Label>
                    <Select
                      key={`gallery-status-${form.gallery_status}`}
                      value={form.gallery_status || undefined}
                      onValueChange={(value) =>
                        setForm((prev) => ({ ...prev, gallery_status: value }))
                      }
                      disabled={updateMutation.isPending}
                    >
                      <SelectTrigger id="gallery_status">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Active">Active</SelectItem>
                        <SelectItem value="Inactive">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                  <Button type="submit" disabled={updateMutation.isPending}>
                    {updateMutation.isPending ? "Updating…" : "Update Image"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate("/gallery-list")}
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

export default GalleryEdit;
