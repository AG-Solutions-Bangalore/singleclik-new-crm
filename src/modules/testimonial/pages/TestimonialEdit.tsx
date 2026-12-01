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
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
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
import { Textarea } from "@/components/ui/textarea";
import { BASE_URL, imageUrl } from "@/lib/constants";
import {
  useDeleteTestimonial,
  usePageOneOptions,
  useTestimonialDetail,
  useUpdateTestimonial,
} from "../hooks/useTestimonial";
import {
  EMPTY_TESTIMONIAL_FORM,
  TESTIMONIAL_RATINGS,
  type TestimonialFormState,
} from "../types/testimonial";

const TestimonialEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: detail, isLoading, error } = useTestimonialDetail(id);
  const { data: pageOptions = [] } = usePageOneOptions();
  const updateMutation = useUpdateTestimonial();
  const deleteMutation = useDeleteTestimonial();

  const [form, setForm] = useState<TestimonialFormState>({ ...EMPTY_TESTIMONIAL_FORM });
  const [image, setImage] = useState<File | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (detail) {
      setForm(detail.data);
      setImage(null);
    }
  }, [detail]);

  const update = (field: keyof TestimonialFormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const onTextChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    update(event.target.name as keyof TestimonialFormState, event.target.value);
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!id) return;
    if (!form.testimonial_for) return toast.error("Please select the page");
    if (!form.testimonial_client_name.trim()) return toast.error("Please enter the client name");
    if (!form.testimonial_description.trim()) return toast.error("Please enter the testimonial text");

    updateMutation.mutate(
      { id, form, file: image },
      { onSuccess: () => navigate("/testimonial-list") },
    );
  };

  const currentImage = detail?.row.testimonial_client_image
    ? imageUrl(
        detail.image_url || `${BASE_URL}/assets/images/testimonial_images/`,
        "testimonial_images",
        detail.row.testimonial_client_image,
      )
    : null;

  const hasPageOption = pageOptions.some((option) => option.page_url === form.testimonial_for);

  return (
    <Layout>
      <div className="flex flex-col gap-4 md:gap-5">
        <PageHeader
          title="Edit Testimonial"
          description="Update the feedback, rating or visibility."
          backTo="/testimonial-list"
        />

        {error ? (
          <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
            Failed to load this testimonial. {error instanceof Error ? error.message : ""}
          </div>
        ) : null}

        {isLoading ? (
          <div className="rounded-xl border border-outline bg-surface-container-lowest shadow-md">
            <Spinner className="py-16" />
          </div>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Testimonial Details</CardTitle>
              <CardDescription>Leave the image empty to keep the current photo.</CardDescription>
            </CardHeader>

            <CardContent>
              <form autoComplete="off" onSubmit={onSubmit}>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="testimonial_for">
                      Page <span className="text-error">*</span>
                    </Label>
                    <Select
                      key={`testimonial-for-${form.testimonial_for || "empty"}-${pageOptions.length}`}
                      value={form.testimonial_for || undefined}
                      onValueChange={(value) => update("testimonial_for", value)}
                      disabled={updateMutation.isPending}
                    >
                      <SelectTrigger id="testimonial_for">
                        <SelectValue placeholder="Select page" />
                      </SelectTrigger>
                      <SelectContent>
                        {!hasPageOption && form.testimonial_for ? (
                          <SelectItem value={form.testimonial_for}>
                            {form.testimonial_for}
                          </SelectItem>
                        ) : null}
                        {pageOptions.map((option) => (
                          <SelectItem key={option.page_url} value={option.page_url}>
                            {option.page_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="testimonial_rating">Rating</Label>
                    <Select
                      key={`testimonial-rating-${form.testimonial_rating}`}
                      value={form.testimonial_rating || undefined}
                      onValueChange={(value) => update("testimonial_rating", value)}
                      disabled={updateMutation.isPending}
                    >
                      <SelectTrigger id="testimonial_rating">
                        <SelectValue placeholder="Select rating" />
                      </SelectTrigger>
                      <SelectContent>
                        {TESTIMONIAL_RATINGS.map((rating) => (
                          <SelectItem key={rating} value={rating}>
                            {rating} {rating === "1" ? "star" : "stars"}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="testimonial_client_name">
                      Client Name <span className="text-error">*</span>
                    </Label>
                    <Input
                      id="testimonial_client_name"
                      name="testimonial_client_name"
                      value={form.testimonial_client_name}
                      onChange={onTextChange}
                      required
                      disabled={updateMutation.isPending}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="testimonial_occupation">Occupation</Label>
                    <Input
                      id="testimonial_occupation"
                      name="testimonial_occupation"
                      value={form.testimonial_occupation}
                      onChange={onTextChange}
                      disabled={updateMutation.isPending}
                    />
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="testimonial_description">
                      Testimonial <span className="text-error">*</span>
                    </Label>
                    <Textarea
                      id="testimonial_description"
                      name="testimonial_description"
                      value={form.testimonial_description}
                      onChange={onTextChange}
                      rows={4}
                      required
                      disabled={updateMutation.isPending}
                    />
                  </div>

                  <ImageUploadField
                    id="testimonial_client_image"
                    label="Client Image"
                    file={image}
                    onChange={setImage}
                    currentSrc={currentImage}
                    hint="Leave empty to keep the current photo"
                    disabled={updateMutation.isPending}
                  />

                  <div className="space-y-2">
                    <Label htmlFor="testimonial_status">Status</Label>
                    <Select
                      key={`testimonial-status-${form.testimonial_status}`}
                      value={form.testimonial_status || undefined}
                      onValueChange={(value) => update("testimonial_status", value)}
                      disabled={updateMutation.isPending}
                    >
                      <SelectTrigger id="testimonial_status">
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
                  <Button type="submit" disabled={updateMutation.isPending || deleteMutation.isPending}>
                    {updateMutation.isPending ? "Updating…" : "Update Testimonial"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setConfirmDelete(true)}
                    disabled={updateMutation.isPending || deleteMutation.isPending}
                    className="text-error hover:bg-error-container hover:text-on-error-container"
                  >
                    Delete
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate("/testimonial-list")}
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
          open={confirmDelete}
          onOpenChange={setConfirmDelete}
          title="Delete testimonial?"
          description={
            detail?.row.testimonial_client_name
              ? `"${detail.row.testimonial_client_name}" will be permanently removed.`
              : undefined
          }
          confirmLabel="Delete"
          loading={deleteMutation.isPending}
          onConfirm={() => {
            if (!id) return;
            deleteMutation.mutate(id, {
              onSuccess: () => {
                setConfirmDelete(false);
                navigate("/testimonial-list");
              },
            });
          }}
        />
      </div>
    </Layout>
  );
};

export default TestimonialEdit;
