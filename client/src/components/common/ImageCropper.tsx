
import { useCallback, useState } from 'react';
import Cropper, { type Area } from 'react-easy-crop';

interface ImageCropperProps {
  imageSrc: string;
  onCrop: (file: File) => void;
  onCancel: () => void;
}

const ImageCropper = ({
  imageSrc,
  onCrop,
  onCancel,
}: ImageCropperProps) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] =
    useState<Area | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleCropComplete = useCallback(
    (_: Area, croppedArea: Area) => {
      setCroppedAreaPixels(croppedArea);
    },
    [],
  );

  const handleSave = async () => {
    if (!croppedAreaPixels) return;

    setIsProcessing(true);

    try {
      const image = new Image();
      image.src = imageSrc;

      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = reject;
      });

      const canvas = document.createElement('canvas');
      canvas.width = croppedAreaPixels.width;
      canvas.height = croppedAreaPixels.height;

      const context = canvas.getContext('2d');

      if (!context) {
        throw new Error('Не вдалося обробити зображення');
      }

      context.drawImage(
        image,
        croppedAreaPixels.x,
        croppedAreaPixels.y,
        croppedAreaPixels.width,
        croppedAreaPixels.height,
        0,
        0,
        canvas.width,
        canvas.height,
      );

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((result) => {
          if (result) resolve(result);
          else reject(new Error('Не вдалося обрізати зображення'));
        }, 'image/jpeg', 0.92);
      });

      onCrop(
        new File([blob], 'restaurant-image.jpg', {
          type: 'image/jpeg',
        }),
      );
    } catch {
      alert('Не вдалося обрізати зображення.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-4 rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
      <h3 className="font-semibold text-gray-900 dark:text-white">
        Обрізання зображення
      </h3>

      <div className="relative h-80 w-full overflow-hidden rounded-lg bg-gray-900">
        <Cropper
          image={imageSrc}
          crop={crop}
          zoom={zoom}
          aspect={4 / 3}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={handleCropComplete}
        />
      </div>

      <div>
        <label className="mb-2 block text-sm text-gray-700 dark:text-gray-200">
          Масштаб
        </label>

        <input
          type="range"
          min={1}
          max={3}
          step={0.1}
          value={zoom}
          onChange={(event) => setZoom(Number(event.target.value))}
          className="w-full"
        />
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleSave}
          disabled={isProcessing}
          className="rounded-lg bg-primary-600 px-4 py-2 text-white disabled:opacity-50"
        >
          {isProcessing ? 'Обробка...' : 'Застосувати обрізання'}
        </button>

        <button
          type="button"
          onClick={onCancel}
          disabled={isProcessing}
          className="rounded-lg bg-gray-200 px-4 py-2 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-100 dark:hover:bg-gray-600"
        >
          Скасувати
        </button>
      </div>
    </div>
  );
};

export default ImageCropper;
