import { RecipeSchema } from "@/lib/validation/recipe";
import { CameraIcon, CoffeeIcon } from "lucide-react";
import Image from "next/image";
import { ChangeEvent, useMemo, useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { Button } from "../ui/button";
import { ImageCropDialog } from "./image-crop-dialog";

type EditableImageProps = {
  isEditing: boolean;
};

export function EditableImage({ isEditing }: EditableImageProps) {
  const { control, setValue } = useFormContext<RecipeSchema>();

  const image = useWatch({
    control,
    name: "image",
  });

  const [isCropOpen, setIsCropOpen] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [originalFile, setOriginalFile] = useState<File | null>(null);

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }
    setOriginalFile(file);

    const reader = new FileReader();
    reader.onload = () => {
      setPreview(reader.result as string);
      setIsCropOpen(true);
    };
    reader.readAsDataURL(file);
  };

  const handleCropCancel = () => {
    setIsCropOpen(false);
    setOriginalFile(null);
  };

  const handleCropComplete = (blob: Blob) => {
    const url = URL.createObjectURL(blob);
    setPreview(url);

    const file = new File([blob], originalFile!.name, { type: blob.type });
    setValue("image", file, {
      shouldDirty: true,
      shouldTouch: true,
    });
  };

  const imageSrc = useMemo(() => {
    if (!image) {
      return null;
    }
    if (typeof image === "string") {
      return image;
    }
    if (image instanceof File) {
      return URL.createObjectURL(image);
    }
    return null;
  }, [image]);

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl">
      {imageSrc ? (
        <Image
          src={imageSrc}
          alt="Oppskrift bilde"
          fill
          className="object-cover"
          priority
        />
      ) : (
        <div className="from-foreground flex h-full w-full items-center justify-center bg-linear-to-tr via-emerald-300 to-emerald-200">
          <div className="flex flex-col items-center justify-center gap-2 text-white opacity-80">
            <CoffeeIcon className="h-12 w-12" />
          </div>
        </div>
      )}

      {isEditing && (
        <>
          <div className="absolute inset-0 flex items-center justify-center transition hover:bg-black/25">
            <Button variant="secondary" className="flex items-center gap-2">
              <CameraIcon className="h-5 w-5" />
              <span>Endre bilde</span>
              <input
                type="file"
                accept="image/*"
                className="absolute inset-0 cursor-pointer opacity-0"
                onChange={handleFileSelect}
              />
            </Button>
          </div>

          <ImageCropDialog
            open={isCropOpen}
            imageSrc={preview!}
            onClose={handleCropCancel}
            onComplete={handleCropComplete}
          />
        </>
      )}
    </div>
  );
}
