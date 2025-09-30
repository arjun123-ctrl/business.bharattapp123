import Draggable from "react-draggable";
import { QRCodeCanvas } from "qrcode.react";
export default function ThreeQRVertical({handleTextChange,handleColorChange,texts}){
    return(
        <div
        id="print"
        className="relative overflow-hidden bg-[url('/3_QR.svg')] bg-no-repeat"
        style={{ width: `${6 * 96}px`, height: `${8.74 * 96}px` }}
      >
        {texts.map(({ id, text, color, x, y }) => (
          <Draggable key={id} defaultPosition={{ x, y }}>
            <div className="absolute cursor-move flex items-center">
              <input
                type="text"
                value={text}
                onChange={(e) => handleTextChange(id, e.target.value)}
                className="bg-transparent text-lg font-medium outline-none"
                style={{ color }}
              />
              <input
                type="color"
                value={color}
                onChange={(e) => handleColorChange(id, e.target.value)}
                className="ml-3 w-8 h-8 p-1 cursor-pointer"
              />
            </div>
          </Draggable>
        ))}

        <Draggable defaultPosition={{ x: 0, y: 0 }}>
          <div className="absolute cursor-move flex items-center">
            <QRCodeCanvas value="www.google.com" size={1.37 * 96} />
          </div>
        </Draggable>

        <Draggable defaultPosition={{ x: 0, y: 0 }}>
          <div className="absolute cursor-move flex items-center">
            <QRCodeCanvas value="www.facebook.com" size={1.37 * 96} />
          </div>
        </Draggable>
        <Draggable defaultPosition={{ x: 0, y: 0 }}>
          <div className="absolute cursor-move flex items-center">
            <QRCodeCanvas value="www.instagram.com" size={1.37 * 96} />
          </div>
        </Draggable>

        {/* Example: for other images using inch-based sizes, set their width and height in pixels */}
        <Draggable defaultPosition={{ x: 0, y: 0 }}>
          <div
            className="absolute cursor-move flex items-center"
            style={{ width: `${1.44 * 96}px`, height: `${1.44 * 96}px` }}
          >
            <img src="/Google.svg" alt="" />
          </div>
        </Draggable>

        <Draggable defaultPosition={{ x: 0, y: 0 }}>
          <div
            className="absolute cursor-move flex items-center"
            style={{ width: `${1.44 * 96}px`, height: `${1.44 * 96}px` }}
          >
            <img src="/Facebook.svg" alt="" />
          </div>
        </Draggable>
        <Draggable defaultPosition={{ x: 0, y: 0 }}>
          <div
            className="absolute cursor-move flex items-center"
            style={{ width: `${1.44 * 96}px`, height: `${1.44 * 96}px` }}
          >
            <img src="/Instagram.svg" alt="" />
          </div>
        </Draggable>

        <Draggable defaultPosition={{ x: 0, y: 0 }}>
          <div
            className="absolute cursor-move flex items-center"
            style={{ width: `${1.57 * 96}px`, height: `${1.57 * 96}px` }}
          >
            <img src="/QR_box.svg" alt="" />
          </div>
        </Draggable>
        <Draggable defaultPosition={{ x: 0, y: 0 }}>
          <div
            className="absolute cursor-move flex items-center"
            style={{ width: `${1.57 * 96}px`, height: `${1.57 * 96}px` }}
          >
            <img src="/QR_box.svg" alt="" />
          </div>
        </Draggable>
        <Draggable defaultPosition={{ x: 0, y: 0 }}>
          <div
            className="absolute cursor-move flex items-center"
            style={{ width: `${1.57 * 96}px`, height: `${1.57 * 96}px` }}
          >
            <img src="/QR_box.svg" alt="" />
          </div>
        </Draggable>
      </div>
    )
}