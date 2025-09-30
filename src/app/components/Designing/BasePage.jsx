"use client";

import React, { useState } from "react";

import domtoimage from "dom-to-image";
import ThreeQRVertical from "./ThreeQRVertical";
import TwoQRVertical from "./TwoQRVertical";
import { fontSizes, imageSizes } from "./data";

const BasePage = ({ businessName, designData, onClose }) => {
  const qrCount = designData.product.slice(-1);
  const [orientation, setOrientation] = useState("Vertical");
  const [activeIndex, setActiveIndex] = useState("1");
  const [activeType, setActiveType] = useState("text");
  console.log(designData, qrCount);
  const [texts, setTexts] = useState([
    {
      id: 1,
      text: "Editable Text 1",
      color: "#FB8500",
      font: "Arial",
      size: "32px",
      x: 0,
      y: 0,
    },
  ]);

  const [images, setImages] = useState([
    { id: 1, url: "", size: "100px", x: 0, y: 0 },
  ]);

  const handleTextChange = (id, newText) => {
    setTexts((prevTexts) =>
      prevTexts.map((text) =>
        text.id === id ? { ...text, text: newText } : text
      )
    );
  };

  const handleColorChange = (id, color) => {
    setTexts((prevTexts) =>
      prevTexts.map((text) => (text.id === id ? { ...text, color } : text))
    );
  };

  const handleFontChange = (id, font) => {
    setTexts((prevTexts) =>
      prevTexts.map((text) => (text.id === id ? { ...text, font } : text))
    );
  };

  const handleSizeChange = (id, size) => {
    setTexts((prevTexts) =>
      prevTexts.map((text) => (text.id === id ? { ...text, size } : text))
    );
  };
  const handleImageSizeChange = (id, size) => {
    setImages((prevImages) =>
      prevImages.map((image) => (image.id === id ? { ...image, size } : image))
    );
  };

  const handleActiveId = (id, type) => {
    setActiveIndex(id);
    setActiveType(type);
  };

  const addTextField = () => {
    const newId = texts.length + 1;
    setTexts([
      ...texts,
      {
        id: newId,
        text: `Editable Text ${newId}`,
        color: "#000000",
        font: "Arial",
        x: 0,
        y: 0,
      },
    ]);
  };
  const addImageField = () => {
    const newId = images.length + 1;
    setImages([
      ...images,
      {
        id: newId,
        url: ``,
        size: "100px",
        x: 0,
        y: 0,
      },
    ]);
  };

  const handleImageUpload = (id, file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const newImageUrl = e.target.result;
      // Update the state with the new image URL for the given id
      setImages((prevImages) =>
        prevImages.map((image) =>
          image.id === id ? { ...image, url: newImageUrl } : image
        )
      );
      // updateImageUrl(id, newImageUrl);
    };
    reader.readAsDataURL(file);
  };

  const downloadAsSVG = () => {
    const printArea = document.getElementById("print");

    domtoimage
      .toPng(printArea)
      .then((dataURL) => {
        const link = document.createElement("a");
        link.href = dataURL;
        link.download = "standee.png";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      })
      .catch((error) => {
        console.error("Oops, something went wrong!", error);
      });
  };

  const fonts = [
    "Arial",
    "Courier New",
    "Georgia",
    "Times New Roman",
    "Verdana",
    "Tahoma",
    "Comic Sans MS",
  ];

  const handleChange = (e) => {
    setSelectedFont(e.target.value);
  };

  const typeqr = () => {
    switch (qrCount) {
      case "2":
        if (orientation === "Vertical")
          return (
            <TwoQRVertical
              handleColorChange={handleColorChange}
              handleTextChange={handleTextChange}
              handleActiveId={handleActiveId}
              texts={texts}
              handleImageUpload={handleImageUpload}
              images={images}
              businessName={businessName}
              urls={designData?.["urls"]}
            />
          );

        break;

      case "3":
        if (orientation === "Vertical")
          return (
            <ThreeQRVertical
              handleColorChange={handleColorChange}
              handleTextChange={handleTextChange}
              texts={texts}
            />
          );

      default:
        break;
    }
  };

  return (
    <div className="fixed w-full z-50 p-5 bg-white min-h-screen h-full overflow-scroll">
      <h2 className="text-2xl text-black font-bold mb-5">
        Bharattapp Standee Designer - {businessName}
      </h2>

      <button
        onClick={downloadAsSVG}
        className="px-4 py-2 mb-5 text-white bg-green-500 rounded hover:bg-green-600"
      >
        Download
      </button>
      <button
        onClick={onClose}
        className="px-4 py-2 mb-5 text-white bg-red-500 rounded hover:bg-red-600"
      >
        Close
      </button>
      <div className="flex gap-2">
        {typeqr()}

        {/* Util Section */}
        <div className="flex flex-col">
          <div className="flex flex-col">
            <button
              onClick={addTextField}
              className="px-4 py-2 mb-5 text-white bg-blue-500 rounded hover:bg-blue-600"
            >
              Add Text Field 📝
            </button>
            <button
              onClick={addImageField}
              className="px-4 py-2 mb-5 text-white bg-blue-500 rounded hover:bg-blue-600"
            >
              Add Image Field 📷
            </button>
          </div>
          {activeType === "text" ? (
            <div className="text-black text-xl w-full border-2 border-black p-2 flex flex-col">
              <div className="flex  gap-4 w-80 mx-auto mt-8">
                <label
                  htmlFor="fontSizeDropdown"
                  className="text-lg font-medium"
                >
                  Select Color:
                </label>
                <input
                  type="color"
                  // value={e.target.value}
                  onChange={(e) =>
                    handleColorChange(activeIndex, e.target.value)
                  }
                  className="ml-3 w-8 h-8 p-1 cursor-pointer"
                />
              </div>
              <div className="flex flex-col gap-4 w-80 mx-auto mt-8">
                <label
                  htmlFor="fontSizeDropdown"
                  className="text-lg font-medium"
                >
                  Select Font Size:
                </label>
                <select
                  id="fontSizeDropdown"
                  // value={fontSize}
                  onChange={(e) => {
                    handleSizeChange(activeIndex, e.target.value);
                  }}
                  className="p-2 border border-gray-300 rounded-md text-base"
                >
                  {fontSizes.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-4 w-80 mx-auto mt-8">
                <label htmlFor="fontDropdown" className="text-lg font-medium">
                  Select Font:
                </label>
                <select
                  id="fontDropdown"
                  // value={selectedFont}
                  onChange={(e) => {
                    handleFontChange(activeIndex, e.target.value);
                  }}
                  className="p-2 border border-gray-300 rounded-md text-base"
                >
                  {fonts.map((font) => (
                    <option key={font} value={font}>
                      {font}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ) : (
            <div className="text-black text-xl w-full border-2 border-black p-2 flex flex-col">
              <div className="flex flex-col  gap-4 w-80 mx-auto mt-8">
                <label
                  htmlFor="fontSizeDropdown"
                  className="text-lg font-medium"
                >
                  Select Image:
                </label>
                <input
                  type="file"
                  accept="image/*"
                  className=" w-full h-full cursor-pointer"
                  onChange={(e) => handleImageUpload(activeIndex, e.target.files[0])}
                />
              </div>
              <div className="flex flex-col gap-4 w-80 mx-auto mt-8">
                <label
                  htmlFor="fontSizeDropdown"
                  className="text-lg font-medium"
                >
                  Select Image Size:
                </label>
                <select
                  id="fontSizeDropdown"
                  onChange={(e) => {
                    handleImageSizeChange(activeIndex, e.target.value);
                  }}
                  className="p-2 border border-gray-300 rounded-md text-base"
                >
                  {imageSizes.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BasePage;
