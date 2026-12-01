import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import Layout from "@/components/layout/Layout";
import { ImageUploadField } from "@/components/common/ImageUploadField";
import { RichTextEditor } from "@/components/common/RichTextEditor";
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
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { BASE_URL, imageUrl } from "@/lib/constants";
import { BlogCategoryPicker } from "../components/BlogCategoryPicker";
import { useBlogCategories, useBlogDetail, useUpdateBlog } from "../hooks/useBlog";
import { EMPTY_BLOG_FORM, slugify, type BlogFormState } from "../types/blog";

const BlogEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: detail, isLoading, error } = useBlogDetail(id);
  const { data: categories = [], isLoading: categoriesLoading } = useBlogCategories();
  const updateMutation = useUpdateBlog();

  const [form, setForm] = useState<BlogFormState>({ ...EMPTY_BLOG_FORM });
  const [bannerImage, setBannerImage] = useState<File | null>(null);

  useEffect(() => {
    if (detail) {
      setForm(detail.data);
      setBannerImage(null);
    }
  }, [detail]);

  const update = (field: keyof BlogFormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const onTextChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    if (name === "blog_title") {
      setForm((prev) => ({
        ...prev,
        blog_title: value,
        blog_slug: prev.blog_slug || slugify(value),
      }));
      return;
    }
    update(name as keyof BlogFormState, value);
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!id) return;

    if (!form.blog_title.trim()) return toast.error("Please enter a blog title");
    if (!form.blog_slug.trim()) return toast.error("Please enter a blog slug");
    if (!form.blog_short_description.trim()) return toast.error("Please enter a short description");
    if (!form.blog_description.trim()) return toast.error("Please add the blog description");
    if (!form.blog_categories_ids.trim()) return toast.error("Please select at least one category");
    if (!form.blog_banner_image_alt.trim()) return toast.error("Please enter banner image alt text");

    updateMutation.mutate(
      { id, form, file: bannerImage },
      { onSuccess: () => navigate("/blog-list") },
    );
  };

  const currentImage =
    detail?.row.blog_banner_image
      ? imageUrl(
          detail.image_url || `${BASE_URL}/assets/images/blog_images/`,
          "blog_images",
          detail.row.blog_banner_image,
        )
      : null;

  return (
    <Layout>
      <div className="flex flex-col gap-4 md:gap-5">
        <PageHeader
          title="Edit Blog"
          description="Update the article content, visibility and metadata."
          backTo="/blog-list"
        />

        {error ? (
          <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
            Failed to load this blog. {error instanceof Error ? error.message : ""}
          </div>
        ) : null}

        {isLoading ? (
          <div className="rounded-xl border border-outline bg-surface-container-lowest shadow-md">
            <Spinner className="py-16" />
          </div>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Blog Details</CardTitle>
              <CardDescription>Changes are published as soon as you save.</CardDescription>
            </CardHeader>

            <CardContent>
              <form autoComplete="off" onSubmit={onSubmit}>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="blog_title">
                      Blog Title <span className="text-error">*</span>
                    </Label>
                    <Input
                      id="blog_title"
                      name="blog_title"
                      value={form.blog_title}
                      onChange={onTextChange}
                      required
                      disabled={updateMutation.isPending}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="blog_slug">
                      Slug <span className="text-error">*</span>
                    </Label>
                    <Input
                      id="blog_slug"
                      name="blog_slug"
                      value={form.blog_slug}
                      onChange={onTextChange}
                      required
                      disabled={updateMutation.isPending}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Categories</Label>
                    <BlogCategoryPicker
                      options={categories}
                      value={form.blog_categories_ids}
                      onChange={(value) => update("blog_categories_ids", value)}
                      loading={categoriesLoading}
                      disabled={updateMutation.isPending}
                    />
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="blog_short_description">
                      Short Description <span className="text-error">*</span>
                    </Label>
                    <Textarea
                      id="blog_short_description"
                      name="blog_short_description"
                      value={form.blog_short_description}
                      onChange={onTextChange}
                      rows={3}
                      required
                      disabled={updateMutation.isPending}
                    />
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <Label>
                      Blog Description <span className="text-error">*</span>
                    </Label>
                    <RichTextEditor
                      value={form.blog_description}
                      onChange={(html) => update("blog_description", html)}
                      disabled={updateMutation.isPending}
                    />
                  </div>

                  <ImageUploadField
                    id="blog_banner_image"
                    label="Banner Image"
                    file={bannerImage}
                    onChange={setBannerImage}
                    currentSrc={currentImage}
                    accept="image/webp,.webp"
                    hint="WebP format required (.webp). Leave empty to keep the current banner."
                    disabled={updateMutation.isPending}
                  />

                  <div className="space-y-2">
                    <Label htmlFor="blog_banner_image_alt">
                      Banner Image Alt <span className="text-error">*</span>
                    </Label>
                    <Input
                      id="blog_banner_image_alt"
                      name="blog_banner_image_alt"
                      value={form.blog_banner_image_alt}
                      onChange={onTextChange}
                      required
                      disabled={updateMutation.isPending}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="blog_index">Blog Index</Label>
                    <Select
                      key={`blog-index-${form.blog_index}`}
                      value={form.blog_index || undefined}
                      onValueChange={(value) => update("blog_index", value)}
                      disabled={updateMutation.isPending}
                    >
                      <SelectTrigger id="blog_index">
                        <SelectValue placeholder="Select index setting" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">Indexed</SelectItem>
                        <SelectItem value="0">No Index</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="blog_meta_keywords">Meta Keywords</Label>
                    <Input
                      id="blog_meta_keywords"
                      name="blog_meta_keywords"
                      value={form.blog_meta_keywords}
                      onChange={onTextChange}
                      disabled={updateMutation.isPending}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="blog_front">Show on Front</Label>
                    <Select
                      key={`blog-front-${form.blog_front}`}
                      value={form.blog_front || undefined}
                      onValueChange={(value) => update("blog_front", value)}
                      disabled={updateMutation.isPending}
                    >
                      <SelectTrigger id="blog_front">
                        <SelectValue placeholder="Select option" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">Yes</SelectItem>
                        <SelectItem value="0">No</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="blog_featured">Featured</Label>
                    <Select
                      key={`blog-featured-${form.blog_featured}`}
                      value={form.blog_featured || undefined}
                      onValueChange={(value) => update("blog_featured", value)}
                      disabled={updateMutation.isPending}
                    >
                      <SelectTrigger id="blog_featured">
                        <SelectValue placeholder="Select option" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">Yes</SelectItem>
                        <SelectItem value="0">No</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="blog_status">Status</Label>
                    <Select
                      key={`blog-status-${form.blog_status}`}
                      value={form.blog_status || undefined}
                      onValueChange={(value) => update("blog_status", value)}
                      disabled={updateMutation.isPending}
                    >
                      <SelectTrigger id="blog_status">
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
                    {updateMutation.isPending ? "Updating…" : "Update Blog"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate("/blog-list")}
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

export default BlogEdit;
