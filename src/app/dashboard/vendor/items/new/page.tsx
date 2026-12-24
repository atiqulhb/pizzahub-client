"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ImagePlus,
  Loader2,
  PlusCircle,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { SafeImage } from "@/components/shared/safe-image";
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
import { Textarea } from "@/components/ui/textarea";
import { apiRequest, uploadImageFile } from "@/lib/api";
import { PIZZA_CATEGORIES } from "@/lib/constants";

export default function VendorAddItemPage() {
  const router = useRouter();
  const { user } = useAuth();

  const [itemName, setItemName] = React.useState("");
  const [category, setCategory] = React.useState<string>(PIZZA_CATEGORIES[0]);
  const [price, setPrice] = React.useState("");
  const [location, setLocation] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [images, setImages] = React.useState<string[]>([]);
  const [uploading, setUploading] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    if (images.length + files.length > 6) {
      toast.error("You can upload up to 6 images per menu item.");
      return;
    }

    setUploading(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        if (file.size > 5 * 1024 * 1024) {
          toast.error(`${file.name} exceeds the 5MB limit.`);
          continue;
        }
        const result = await uploadImageFile(file, "/api/upload/image");
        uploadedUrls.push(result.url);
      }
      if (uploadedUrls.length > 0) {
        setImages((prev) => [...prev, ...uploadedUrls]);
        toast.success(`${uploadedUrls.length} image(s) uploaded via ImgBB!`);
      }
    } catch (err) {
      toast.error(
        (err as Error).message ||
          "Image upload failed. Please check server IMGBB_API_KEY configuration."
      );
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleRemoveImage = (url: string) => {
    setImages((prev) => prev.filter((u) => u !== url));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (itemName.trim().length < 2) {
      toast.error("Item name must be at least 2 characters.");
      return;
    }
    if (Number(price) <= 0 || Number.isNaN(Number(price))) {
      toast.error("Please enter a valid price greater than 0.");
      return;
    }
    if (location.trim().length < 2) {
      toast.error("Please enter your restaurant area or city.");
      return;
    }
    if (description.trim().length < 10) {
      toast.error("Description must be at least 10 characters.");
      return;
    }
    if (images.length === 0) {
      toast.error("Please upload at least one item photo via ImgBB.");
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest("/api/menu-items", {
        method: "POST",
        body: {
          itemName: itemName.trim(),
          category,
          price: Number(price),
          location: location.trim(),
          description: description.trim(),
          images,
        },
      });
      toast.success(
        "Menu item submitted! It will appear publicly once approved by an admin."
      );
      router.push("/dashboard/vendor/items");
    } catch (err) {
      toast.error((err as Error).message || "Could not submit menu item.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <Button variant="ghost" size="sm" asChild className="mb-2">
          <Link href="/dashboard/vendor/items">
            <ArrowLeft className="h-4 w-4" />
            Back to My Menu Items
          </Link>
        </Button>
        <h1 className="text-3xl font-bold text-foreground">Add Menu Item</h1>
        <p className="text-sm text-muted-foreground mt-1">
          All new items start as <strong>Pending</strong> until reviewed by an
          administrator. Free plans allow up to 3 active/pending items.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Dish Details</CardTitle>
          <CardDescription>
            Upload clear, appetizing photography (hosted securely via ImgBB).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="item-name">Item Name *</Label>
                <Input
                  id="item-name"
                  placeholder="Truffle Mushroom Bianca"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="item-category">Category *</Label>
                <select
                  id="item-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground"
                >
                  {PIZZA_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="item-price">Price (USD) *</Label>
                <Input
                  id="item-price"
                  type="number"
                  step="0.01"
                  min="0.50"
                  placeholder="16.50"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="item-location">Location (Area / City) *</Label>
                <Input
                  id="item-location"
                  placeholder="Gulshan, Dhaka"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="item-desc">Description *</Label>
              <Textarea
                id="item-desc"
                placeholder="Describe crust fermentation, sauce, cheeses, toppings, and serving size..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            {/* ImgBB File Uploader */}
            <div className="space-y-3">
              <Label>Item Photos (Required · ImgBB Upload) *</Label>

              <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border bg-secondary/30 p-6 text-center cursor-pointer transition-colors hover:border-primary/50 hover:bg-secondary/50">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleImageUpload}
                  disabled={uploading || user?.isBlocked}
                />
                {uploading ? (
                  <>
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <span className="text-sm font-semibold text-foreground">
                      Uploading image(s) to ImgBB...
                    </span>
                  </>
                ) : (
                  <>
                    <ImagePlus className="h-8 w-8 text-primary" />
                    <span className="text-sm font-semibold text-foreground">
                      Click to upload pizza photos
                    </span>
                    <span className="text-xs text-muted-foreground">
                      JPG, PNG, WebP up to 5MB each (max 6 photos)
                    </span>
                  </>
                )}
              </label>

              {images.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {images.map((url) => (
                    <div
                      key={url}
                      className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border group"
                    >
                      <SafeImage src={url} alt="Uploaded menu preview" className="h-full w-full" />
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(url)}
                        className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white hover:bg-red-600 cursor-pointer"
                        aria-label="Remove image"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button
                type="submit"
                size="lg"
                disabled={submitting || uploading || user?.isBlocked}
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <PlusCircle className="h-4 w-4" />
                )}
                Submit For Approval
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link href="/dashboard/vendor/items">Cancel</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
