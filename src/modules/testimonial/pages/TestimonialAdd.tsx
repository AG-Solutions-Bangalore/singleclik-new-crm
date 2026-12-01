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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useCreateTestimonial, usePageOneOptions } from "../hooks/useTestimonial";
import {
  EMPTY_TESTIMONIAL_FORM,
  TESTIMONIAL_RATINGS,
  type TestimonialFormState,
} from "../types/testimonial";

const TestimonialAdd = () => {
  const navigate = useNavigate();
  const createMutation = useCreateTestimonial();
  const { data: pageOptions = [], isLoading: pagesLoading } = usePageOneOptions();

  const [form, setForm] = useState<TestimonialFormState>({ ...EMPTY_TESTIMONIAL_FORM });
  const [image, setImage] = useState<File | null>(null);

  const update = (field: keyof TestimonialFormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const onTextChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    update(event.target.name as keyof TestimonialFormState, event.target.value);
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.testimonial_for) return toast.error("Please select the page");
    if (!form.testimonial_client_name.trim()) return toast.error("Please enter the client name");
    if (!form.testimonial_description.trim()) return toast.error("Please enter the testimonial text");
    if (!image) return toast.error("Please choose a client image");

    createMutation.mutate(
      { form, file: image },
      { onSuccess: () => navigate("/testimonial-list") },
    );
  };

  return (
    <Layout>
      <div className="flex flex-col gap-4 md:gap-5">
        <PageHeader
          title="Add Testimonial"
          description="Create a new client testimonial for the website."
          backTo="/testimonial-list"
        />

        <Card>
          <CardHeader>
            <CardTitle>Testimonial Details</CardTitle>
            <CardDescription>Fields marked with an asterisk are required.</CardDescription>
          </CardHeader>

          <CardContent>
            <form autoComplete="off" onSubmit={onSubmit}>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="testimonial_for">
                    Page <span className="text-error">*</span>
                  </Label>
                  <Select
                    value={form.testimonial_for}
                    onValueChange={(value) => update("testimonial_for", value)}
                    disabled={createMutation.isPending || pagesLoading}
                  >
                    <SelectTrigger id="testimonial_for">
                      <SelectValue placeholder="Select page" />
                    </SelectTrigger>
                    <SelectContent>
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
                    value={form.testimonial_rating}
                    onValueChange={(value) => update("testimonial_rating", value)}
                    disabled={createMutation.isPending}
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
                    disabled={createMutation.isPending}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="testimonial_occupation">Occupation</Label>
                  <Input
                    id="testimonial_occupation"
                    name="testimonial_occupation"
                    value={form.testimonial_occupation}
                    onChange={onTextChange}
                    disabled={createMutation.isPending}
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
                    disabled={createMutation.isPending}
                  />
                </div>

                <ImageUploadField
                  id="testimonial_client_image"
                  label="Client Image"
                  file={image}
                  onChange={setImage}
                  hint="Square images work best."
                  required
                  disabled={createMutation.isPending}
                />
              </div>

              <FormActions
                isPending={createMutation.isPending}
                pendingLabel="Creating…"
                submitLabel="Create Testimonial"
                backTo="/testimonial-list"
              />
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default TestimonialAdd;
