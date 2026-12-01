import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Layout from "@/components/layout/Layout";
import { FormActions } from "@/components/common/FormActions";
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
import { Textarea } from "@/components/ui/textarea";
import { BlogCategoryPicker } from "../components/BlogCategoryPicker";
import { useBlogCategories, useCreateBlog } from "../hooks/useBlog";
import { EMPTY_BLOG_FORM, slugify, type BlogFormState } from "../types/blog";

const BlogAdd = () => {
  const navigate = useNavigate();
  const createMutation = useCreateBlog();
  const { data: categories = [], isLoading: categoriesLoading } = useBlogCategories();

  const [form, setForm] = useState<BlogFormState>({ ...EMPTY_BLOG_FORM });
  const [bannerImage, setBannerImage] = useState<File | null>(null);
  const [slugEdited, setSlugEdited] = useState(false);

  const update = (field: keyof BlogFormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const onTextChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    if (name === "blog_title") {
      setForm((prev) => ({
        ...prev,
        blog_title: value,
        blog_slug: slugEdited ? prev.blog_slug : slugify(value),
        blog_banner_image_alt: prev.blog_banner_image_alt || value,
      }));
      return;
    }
    if (name === "blog_slug") setSlugEdited(true);
    update(name as keyof BlogFormState, value);
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.blog_title.trim()) return toast.error("Please enter a blog title");
    if (!form.blog_slug.trim()) return toast.error("Please enter a blog slug");
    if (!form.blog_short_description.trim()) return toast.error("Please enter a short description");
    if (!form.blog_description.trim()) return toast.error("Please add the blog description");
    if (!form.blog_categories_ids.trim()) return toast.error("Please select at least one category");
    if (!form.blog_banner_image_alt.trim()) return toast.error("Please enter banner image alt text");
    if (!bannerImage) return toast.error("Please choose a banner image");

    createMutation.mutate(
      { form, file: bannerImage },
      { onSuccess: () => navigate("/blog-list") },
    );
  };

  return (
    <Layout>
      <div className="flex flex-col gap-4 md:gap-5">
        <PageHeader
          title="Create Blog"
          description="Write and publish an article with a rich-text body."
          backTo="/blog-list"
        />

        <Card>
          <CardHeader>
            <CardTitle>Blog Details</CardTitle>
            <CardDescription>
              Add the title, content, categories and search metadata.
            </CardDescription>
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
                    placeholder="e.g. How to grow your local business"
                    required
                    disabled={createMutation.isPending}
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
                    placeholder="how-to-grow-your-local-business"
                    required
                    disabled={createMutation.isPending}
                  />
                </div>

                <div className="space-y-2">
                  <Label>
                    Categories <span className="text-error">*</span>
                  </Label>
                  <BlogCategoryPicker
                    options={categories}
                    value={form.blog_categories_ids}
                    onChange={(value) => update("blog_categories_ids", value)}
                    loading={categoriesLoading}
                    disabled={createMutation.isPending}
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
                    placeholder="Brief summary shown on blog cards and search results…"
                    required
                    disabled={createMutation.isPending}
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label>
                    Blog Description <span className="text-error">*</span>
                  </Label>
                  <RichTextEditor
                    value={form.blog_description}
                    onChange={(html) => update("blog_description", html)}
                    placeholder="Write the full article…"
                    disabled={createMutation.isPending}
                  />
                </div>

                <ImageUploadField
                  id="blog_banner_image"
                  label="Banner Image"
                  file={bannerImage}
                  onChange={setBannerImage}
                  accept="image/webp,.webp"
                  hint="WebP format required (.webp). Wide images work best (1200 × 630)."
                  required
                  disabled={createMutation.isPending}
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
                    placeholder="Describe the banner image"
                    required
                    disabled={createMutation.isPending}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="blog_index">Blog Index</Label>
                  <Select
                    value={form.blog_index}
                    onValueChange={(value) => update("blog_index", value)}
                    disabled={createMutation.isPending}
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
                    placeholder="business, growth, local, crm"
                    disabled={createMutation.isPending}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="blog_front">Show on Front</Label>
                  <Select
                    value={form.blog_front}
                    onValueChange={(value) => update("blog_front", value)}
                    disabled={createMutation.isPending}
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
                    value={form.blog_featured}
                    onValueChange={(value) => update("blog_featured", value)}
                    disabled={createMutation.isPending}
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
              </div>

              <FormActions
                isPending={createMutation.isPending}
                pendingLabel="Creating…"
                submitLabel="Create Blog"
                backTo="/blog-list"
              />
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default BlogAdd;
