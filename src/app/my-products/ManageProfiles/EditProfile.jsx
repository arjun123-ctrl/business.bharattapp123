"use client";

import {
  FaTwitter,
  FaLinkedin,
  FaFacebook,
  FaInstagram,
  FaYoutube,
  FaGlobe,
  FaPhone,
  FaCreditCard,
  FaWhatsapp,
  FaEnvelope,
  FaGoogle,
} from "react-icons/fa";
import { useEffect, useState } from "react";
import CustomerNavBar from "@/app/components/CustomerNavBar";
import Popup from "@/app/components/AlertPopups";
import axios from "axios";
import { toast } from "react-toastify";
import LoadingScreen from "@/app/components/LoadingScreen";
import ImageCropper from "@/app/components/ImageCropper";

const socialPlatforms = [
  {
    name: "Phone",
    icon: FaPhone,
    url: "https://www.youtube.com",
    color: "text-green-400",
  },
  {
    name: "Twitter",
    icon: FaTwitter,
    url: "https://www.youtube.com",
    color: "text-blue-400",
  },
  {
    name: "LinkedIn",
    icon: FaLinkedin,
    url: "https://www.youtube.com",
    color: "text-blue-600",
  },
  {
    name: "Payment",
    icon: FaCreditCard,
    url: "https://www.youtube.com",
    color: "text-black",
  },
  {
    name: "Facebook",
    icon: FaFacebook,
    url: "https://www.youtube.com",
    color: "text-blue-600",
  },
  {
    name: "Instagram",
    icon: FaInstagram,
    url: "https://www.youtube.com",
    color: "text-red-600",
  },
  {
    name: "YouTube",
    icon: FaYoutube,
    url: "https://www.youtube.com",
    color: "text-red-500",
  },
  {
    name: "Website",
    icon: FaGlobe,
    url: "https://www.youtube.com",
    color: "text-black",
  },
  {
    name: "Whatsapp",
    icon: FaWhatsapp,
    url: "https://www.youtube.com",
    color: "text-black",
  },
  {
    name: "Email",
    icon: FaEnvelope,
    url: "https://www.youtube.com",
    color: "text-black",
  },
  {
    name: "Google",
    icon: FaGoogle,
    url: "https://www.youtube.com",
    color: "text-red-600",
  },
];

export default function EditProfiles({ data }) {
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState(data.name);
  const [number, setNumber] = useState(data.number ? data.number : "");
  const [coverPhoto, setCoverPhoto] = useState(
    data.cover_pic_url ? data.cover_pic_url : null
  );
  const [profilePicture, setProfilePicture] = useState(
    data.profile_pic_url ? data.profile_pic_url : null
  );
  const [profileToBeCropped, setProfileToBeCropped] = useState(null);
  const [isVisible, setVisible] = useState(true);
  const [bio, setBio] = useState(data.bio ? data.bio : "");
  const [coverToBeCropped, setCoverToBeCropped] = useState(null);
  const [socialLinks, setSocialLinks] = useState(() => {
    const defaultLinks = Array(9).fill({ platform: "", url: "" });

    return defaultLinks.map((_, index) => ({
      platform: data[`link${index + 1}_app`] || "", // Fill the platform from linkX_app
      url: data[`link${index + 1}`] || "", // Fill the url from linkX
    }));
  });

  const [editingTile, setEditingTile] = useState(null); // Track which tile is being edited

  useEffect(() => {
    setProfileToBeCropped(null);
  }, [profilePicture]);

  useEffect(() => {
    setCoverToBeCropped(null);
  }, [coverPhoto]);

  // Handle image uploads
  const handleImageUpload = (e, setter) => {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onloadend = () => {
      setter(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  // Handle social link updates
  const handleSocialLinkChange = (platform, url) => {
    const updatedLinks = [...socialLinks];
    updatedLinks[editingTile] = { platform, url };
    setSocialLinks(updatedLinks); // Close the popup
  };

  const saveChange = async () => {
    // Create a FormData object to handle text and file uploads
    setLoading(true);
    const formData = new FormData();

    // Append text fields to the FormData
    formData.append("name", name || "");
    formData.append("number", number || "");
    formData.append("bio", bio || "");
    formData.append("id", data.id);

    // Append social links array as a JSON string
    formData.append("socialLinks", JSON.stringify(socialLinks || []));

    // If there is a profile picture, append the file
    if (profilePicture) {
      try {
        if (profilePicture.startsWith("data:")) {
          // Handle data URLs (e.g., base64)
          const profileFile = dataURLtoFile(
            profilePicture,
            "profile_picture.jpg"
          );
          formData.append("profilePicture", profileFile);
        } else {
          const profileFile = await fetch(profilePicture)
            .then((res) => res.blob())
            .then(
              (blob) =>
                new File([blob], "profile_picture.jpg", { type: "image/jpeg" })
            );
          formData.append("profilePicture", profileFile);
        }
      } catch (error) {
        console.log(error)
      }
    }

    // If there is a cover photo, append the file
    if (coverPhoto) {
      try {
        if (coverPhoto.startsWith("data:")) {
          // Handle data URLs (e.g., base64)
          const coverFile = dataURLtoFile(coverPhoto, "cover_photo.jpg");
          formData.append("coverPhoto", coverFile);
        } else {
          const coverFile = await fetch(coverPhoto)
            .then((res) => res.blob())
            .then(
              (blob) =>
                new File([blob], "cover_photo.jpg", { type: "image/jpeg" })
            );
          formData.append("coverPhoto", coverFile);
        }
      } catch (error) {
        console.log(error)
      }
    }

    // console.log(...formData); // For debugging purposes
    try {
      // Axios POST request with FormData
      const response = await axios.post("/api/user-api/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data", // Axios automatically sets correct headers
        },
      });

      // Handle the response
      toast.success("Profile updated. See live.");

      setLoading(false);
      window.location.href = `/service/business-profile?u=${data.user_id}&p=${data.product_id}`;
    } catch (error) {
      toast.error("Error uploading data:");
      console.log("Error in resposne",error)
    }
  };

  // Helper function to convert data URL to a File object
  function dataURLtoFile(dataUrl, filename) {
    try{
      const arr = dataUrl.split(",");
    const mime = arr[0].match(/:(.*?);/)[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, { type: mime });
    }catch(error){
      console.log("failed to uri",error)
    }
  }

  return (
    <>
      <CustomerNavBar />
      {loading && <LoadingScreen />}
      {profileToBeCropped && (
        <ImageCropper
          imageSrc={profileToBeCropped}
          onCropComplete={setProfilePicture}
          aspect={1}
          style={{
            cropAreaStyle: {
              borderRadius: "50%", // Make the cropping area circular
            },
          }}
        />
      )}
      {coverToBeCropped && (
        <ImageCropper
          imageSrc={coverToBeCropped}
          onCropComplete={setCoverPhoto}
          aspect={4 / 3}
          style={{}}
        />
      )}

      <Popup
        isVisible={isVisible}
        onClose={() => {
          setVisible(false);
        }}
      />
      <div className="min-h-screen bg-gray-100 flex flex-col items-center p-4">
        {/* Editable Cover Photo */}
        <div className="w-full h-56 relative mb-4">
          {coverPhoto ? (
            <img
              src={coverPhoto}
              alt="Cover Photo"
              className="w-full h-full object-cover rounded-b-xl"
            />
          ) : (
            <div className="w-full h-full bg-gray-200 flex items-center justify-center rounded-b-xl">
              <p className="text-gray-500">Cover Photo Placeholder</p>
            </div>
          )}
          <input
            type="file"
            accept="image/*"
            onChange={(e) => handleImageUpload(e, setCoverToBeCropped)}
            className="absolute top-0 left-0 opacity-0 w-full h-full cursor-pointer"
          />
        </div>

        {/* Editable Profile Picture */}
        <div className="relative -mt-20 w-32 h-32 z-40 ">
          {profilePicture ? (
            <img
              src={profilePicture}
              alt="Profile Picture"
              className="w-full h-full rounded-full object-cover border-4 border-white shadow-lg"
            />
          ) : (
            <div className="w-full h-full bg-gray-300 rounded-full flex items-center justify-center border-4 border-white">
              <p className="text-gray-500">Profile Pic</p>
            </div>
          )}
          <input
            type="file"
            accept="image/*"
            onChange={(e) => handleImageUpload(e, setProfileToBeCropped)}
            className="absolute top-0 left-0 opacity-0 w-full h-full cursor-pointer"
          />
        </div>

        {/* Name and Bio Section */}
        <div
          className={`mt-4 text-center transition-all duration-700 ease-in-out`}
        >
          {/* Editable Name */}
          <input
            type="text"
            defaultValue={name}
            onChange={(e) => setName(e.target.value)}
            className="text-2xl font-bold text-gray-900 bg-transparent text-center focus:outline-none"
            placeholder="Enter your name"
          />

          {/* Editable Bio */}
          <div className="w-full max-w-md mt-2 text-center">
      <textarea
        maxLength="100"
        value={bio}
        onChange={(e) => setBio(e.target.value)}
        className="w-full bg-transparent text-gray-600 px-4 text-sm focus:outline-none resize-none"
        placeholder="Write something about yourself..."
        rows="3"
      />
      <div className="text-xs text-gray-500 mt-1">
        {bio.length} / 100 characters
      </div>
    </div>
          <div className="flex items-center justify-center">
            <div className="basis-1">
              <input
                type="text"
                defaultValue={number}
                className="text-lg basis-1 font-bold text-gray-900 bg-transparent text-center focus:outline-none border-2 "
                placeholder="Enter your mobile"
                onChange={(e) => setNumber(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Social Media Tiles Grid */}
        <div className="grid grid-cols-3 gap-6 mt-2 p-4 max-w-lg w-[85%] mb-6">
          {socialLinks.map((link, index) => {
            const Icon = socialPlatforms.find(
              (platform) => platform.name === link.platform
            )?.icon;
            return (
              <button
                key={index}
                onClick={() => setEditingTile(index)}
                className="p-4 bg-white rounded-lg shadow-lg transform hover:scale-105 transition-transform duration-300"
              >
                {Icon ? (
                  <Icon className="text-3xl text-blue-600 mx-auto" />
                ) : (
                  <p className="text-gray-400 text-3xl">+</p>
                )}
              </button>
            );
          })}
        </div>

        {/* Popup for Editing Social Link */}
        {editingTile !== null && (
          <div className="fixed inset-0 bg-black z-50 bg-opacity-50 flex items-center justify-center">
            <div className="bg-white rounded-lg p-4 max-w-sm w-full text-black">
              <div className="flex justify-between">
                <h3 className="text-lg font-bold mb-4">Edit Social Link</h3>
                <h2
                  className="cursor-pointer"
                  onClick={() => setEditingTile(null)}
                >
                  ❌
                </h2>
              </div>
              {/* Platform Selection */}
              <select
                className="w-full mb-4 p-2 border rounded-lg"
                value={socialLinks[editingTile].platform}
                onChange={(e) =>
                  handleSocialLinkChange(
                    e.target.value,
                    socialLinks[editingTile].url
                  )
                }
              >
                <option value="">Select Platform</option>
                {socialPlatforms.map((platform) => (
                  <option key={platform.name} value={platform.name}>
                    {platform.name}
                  </option>
                ))}
              </select>

              {/* URL Input */}
              <input
                type="url"
                placeholder="https://"
                value={socialLinks[editingTile].url}
                onChange={(e) =>
                  handleSocialLinkChange(
                    socialLinks[editingTile].platform,
                    e.target.value
                  )
                }
                className="w-full mb-4 p-2 border rounded-lg"
              />

              {/* Save & Close Button */}
              <button
                onClick={() => setEditingTile(null)}
                className="w-full bg-blue-500 text-white py-2 rounded-lg"
              >
                Save
              </button>
            </div>
          </div>
        )}
        <div className="fixed flex justify-center w-full bottom-0 bg-blue-100 rounded-lg ">
          <a
            className="shadow-lg px-4 py-2 border-2 border-black bg-yellow-400 text-black text-lg rounded-lg m-1"
            href={`/service/business-profile?u=${data.user_id}&p=${data.product_id}`}
          >
            see live
          </a>
          <button
            onClick={saveChange}
            className="shadow-lg px-4 py-2 border-2 border-black bg-green-400 text-black text-lg rounded-lg m-1"
          >
            Save Changes
          </button>
        </div>
      </div>
    </>
  );
}
