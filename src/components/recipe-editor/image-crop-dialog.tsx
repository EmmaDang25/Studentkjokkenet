import { useCallback, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog";
import Cropper, { Area, Point } from "react-easy-crop";
import { Button } from "../ui/button";
import { getCroppedImage } from "@/lib/crop";

type ImageCropDialogProps = {
  open: boolean;
  imageSrc: string;
  onClose: () => void;
  onComplete: (blob: Blob) => void;
};

export function ImageCropDialog({
  open,
  imageSrc,
  onClose,
  onComplete,
}: ImageCropDialogProps) {
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);

  const onCropComplete = useCallback((_: Area, croppedAreaPixels: Area) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleApply = async () => {
    if (!croppedAreaPixels) {
      return;
    }
    const blob = await getCroppedImage(imageSrc, croppedAreaPixels);
    onComplete(blob);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Crop bildet</DialogTitle>
        </DialogHeader>

        <div className="relative h-100 w-full bg-black">
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            aspect={16 / 9}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={onCropComplete}
          />
        </div>

        <div className="mt-4 flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Avbryt
          </Button>
          <Button disabled={croppedAreaPixels === null} onClick={handleApply}>
            Bruk
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
