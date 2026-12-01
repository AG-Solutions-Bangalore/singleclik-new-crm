import { useState } from "react";
import type { FormEvent } from "react";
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
import { PageHeader } from "@/components/ui/page-header";
import { useCreateGallery } from "../hooks/useGallery";

const GalleryAdd = () => {
  const navigate = useNavigate();
  const createMutation = useCreateGallery();
  const [image, setImage] = useState<File | null>(null);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!image) return toast.error("Please choose an image");

    createMutation.mutate(
      { file: image },
      { onSuccess: () => navigate("/gallery-list") },
    );
  };

  return (
    <Layout>
      <div className="flex flex-col gap-4 md:gap-5">
        <PageHeader
          title="Add Gallery Image"
          description="Upload a new image to the website gallery."
          backTo="/gallery-list"
        />

        <Card>
          <CardHeader>
            <CardTitle>Gallery Image</CardTitle>
            <CardDescription>Choose a single image to add to the gallery.</CardDescription>
          </CardHeader>

          <CardContent>
            <form autoComplete="off" onSubmit={onSubmit}>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <ImageUploadField
                  id="gallery_image"
                  label="Image"
                  file={image}
                  onChange={setImage}
                  accept="image/webp,.webp"
                  hint="WebP format required (.webp). Landscape images work best."
                  required
                  disabled={createMutation.isPending}
                />
              </div>

              <FormActions
                isPending={createMutation.isPending}
                pendingLabel="Uploading…"
                submitLabel="Add Image"
                backTo="/gallery-list"
              />
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default GalleryAdd;
