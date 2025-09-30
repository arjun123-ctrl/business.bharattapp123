import { useState, useCallback } from 'react';
import Cropper from 'react-easy-crop';
import { getCroppedImg } from '../util/cropImage'; // Custom helper function

const ImageCropper = ({ imageSrc, onCropComplete,style,aspect }) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  const onCropChange = (newCrop) => setCrop(newCrop);
  const onZoomChange = (newZoom) => setZoom(newZoom);

  const onCropAreaComplete = useCallback((croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleCrop = async () => {
    const croppedImage = await getCroppedImg(imageSrc, croppedAreaPixels);
    onCropComplete(croppedImage);
  };

  return (
    <div className="fixed flex flex-col inset-0 items-center justify-center z-50 ">
      <div className="">
        <Cropper
          image={imageSrc}
          crop={crop}
          zoom={zoom}
          aspect={aspect} // 1:1 aspect ratio for circle crop
          onCropChange={onCropChange}
          onZoomChange={onZoomChange}
          onCropComplete={onCropAreaComplete}
          style={style}
        />
      </div>
      <button
        className="mt-4 px-4 py-2 z-50 bg-blue-500 text-white rounded"
        onClick={handleCrop}
      >
        Done
      </button>
      
    </div>
  );
};

export default ImageCropper;
