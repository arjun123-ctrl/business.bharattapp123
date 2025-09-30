import Draggable from "react-draggable";
import { QRCodeCanvas } from "qrcode.react";
export default function TwoQRVertical({
  handleTextChange,
  handleColorChange,
  handleImageUpload,
  texts,
  images,
  businessName,
  handleActiveId,
  urls,
}) {
  console.log(urls, businessName);
  return (
    <div
      id="print"
      className="relative w-fit overflow-hidden bg-[url('/2_Qr.svg')] bg-no-repeat"
      style={{ width: `${6 * 96}px`, height: `${6.28 * 96}px` }}
    >
      {texts.map(({ id, text, color,size,font, x, y }) => (
        <Draggable key={id} defaultPosition={{ x, y }}>
          <div className="absolute cursor-move flex items-center">
            <input
              type="text"
              defaultValue={businessName}
              // onChange={(e) => handleTextChange(id, e.target.value)}
              className={`bg-transparent font-medium outline-none`}
              style={{ color,fontFamily:font,fontSize:size }}
              onClick={()=>handleActiveId(id,"text")}
            />
            
          </div>
        </Draggable>
      ))}
      {images.map(({ id, url,size, x, y }) => (
  <Draggable key={id} defaultPosition={{ x, y }}>
  <div className="absolute cursor-move flex items-center">
    
    <img
      src={url || "/Logo.png"}
      alt="Uploaded Preview"
      className="object-contain"
      style={{
        width: size,
        height: size,
      }}
      onClick={(e) => {
        e.stopPropagation(); // Prevent triggering drag when clicking image
        handleActiveId(id, "image");
      }}
    />
  </div>
</Draggable>

))}

 
     
      {/* logo area */}

      <div
        className="absolute cursor-move flex items-center"
        style={{
          width: `${1.44 * 96}px`,
          height: `${1.44 * 96}px`,
          top: `${1.23 * 96}px`,
          left: `${0.8 * 96}px`,
        }}
      >
        <img src={`/${urls[0]["app_name"]}.svg`} alt="" />
      </div>

      <div
        className="absolute cursor-move flex items-center"
        style={{
          width: `${1.44 * 96}px`,
          height: `${1.44 * 96}px`,
          top: `${3.29 * 96}px`,
          left: `${0.8 * 96}px`,
        }}
      >
        <img src={`/${urls[1]["app_name"]}.svg`} alt="" />
      </div>

      {/* QR area */}
      <div
        className="items-center justify-center"
        style={{
          width: `${1.57 * 96}px`,
          height: `${1.57 * 96}px`,
          display: "flex",
          position: "absolute",
          top: `${1.16 * 96}px`,
          right: `${0.8 * 96}px`,
        }}
      >
        <img className="absolute" src="/QR_box.svg" alt="" />
        <QRCodeCanvas
          className="absolute"
          style={{ margin: "auto" }}
          value={`${window.location.origin}/service/redirecting?id=${urls[0]["url"]}`}
          size={1.37 * 96}
        />
      </div>
      <div
        className=" cursor-move items-center justify-center"
        style={{
          width: `${1.57 * 96}px`,
          height: `${1.57 * 96}px`,
          display: "flex",
          position: "absolute",
          top: `${3.22 * 96}px`,
          right: `${0.8 * 96}px`,
        }}
      >
        <img className="absolute" src="/QR_box.svg" alt="" />
        <QRCodeCanvas
          className="absolute"
          style={{ margin: "auto" }}
          value={`${window.location.origin}/service/redirecting?id=${urls[0]["url"]}`}
          size={1.37 * 96}
        />
      </div>
    </div>
  );
}
