"use client";
import {
  FaTwitter,
  FaLinkedin,
  FaFacebook,
  FaInstagram,
  FaYoutube,
  FaSnapchat,
  FaGlobe,
  FaPhone,
  FaCreditCard,
  FaWhatsapp,
  FaEnvelope,
  FaGoogle,
} from "react-icons/fa";
import { FaShareAlt } from "react-icons/fa";

import { useState, useEffect } from "react";
import WelcomeScreen from "@/app/components/WelcomeScreen";

const socialPlatforms = {
  Phone: {
    name: "Phone",
    icon: FaPhone,
    url: "https://www.youtube.com",
    color: "text-green-400",
    image: "/5-orange.png",
  },
  Twitter: {
    name: "Twitter",
    icon: FaTwitter,
    url: "https://www.youtube.com",
    color: "text-blue-400",
    image: "/4-orange.png",
  },
  LinkedIn: {
    name: "Linkedin",
    icon: FaLinkedin,
    url: "https://www.youtube.com",
    color: "text-blue-600",
    image: "/6-orange.png",
  },
  Payment: {
    name: "Payment",
    icon: FaCreditCard,
    url: "https://www.youtube.com",
    color: "text-black",
    image: "/10-orange.png",
  },
  Facebook: {
    name: "Facebook",
    icon: FaFacebook,
    url: "https://www.youtube.com",
    color: "text-blue-600",
    image: "/2-orange.png",
  },
  Instagram: {
    name: "Instagram",
    icon: FaInstagram,
    url: "https://www.youtube.com",
    color: "text-red-600",
    image: "/1-orange.png",
  },
  YouTube: {
    name: "Youtube",
    icon: FaYoutube,
    url: "https://www.youtube.com",
    color: "text-red-500",
    image: "/9-orange.png",
  },
  Whatsapp: {
    name: "Whatsapp",
    icon: FaWhatsapp,
    url: "https://www.youtube.com",
    color: "text-green-600",
    image: "/7-orange.png",
  },
  Website: {
    name: "Website",
    icon: FaGlobe,
    url: "https://www.youtube.com",
    color: "text-black",
    image: "/3-orange.png",
  },
  Email: {
    name: "Email",
    icon: FaEnvelope,
    url: "https://www.youtube.com",
    color: "text-red-600",
    image: "/8-orange.png",
  },
  Google: {
    name: "Google",
    icon: FaGoogle,
    url: "https://www.youtube.com",
    color: "text-red-600",
    image: "/11-orange.png",
  },
};

export default function BusinessProfile({ data }) {
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState(data.name);
  const [number, setNumber] = useState(data.number ? data.number : null);
  const [coverPhoto, setCoverPhoto] = useState(
    data.cover_pic_url ? data.cover_pic_url : null
  );
  const [profilePicture, setProfilePicture] = useState(
    data.profile_pic_url ? data.profile_pic_url : null
  );
  const [isVisible, setVisible] = useState(true);
  const [bio, setBio] = useState(data.bio ? data.bio : "Enter your bio");
  const [socialLinks, setSocialLinks] = useState(() => {
    const defaultLinks = Array(9).fill({ platform: "", url: "" });

    return defaultLinks.map((_, index) => ({
      platform: data[`link${index + 1}_app`] || "", // Fill the platform from linkX_app
      url: data[`link${index + 1}`] || "", // Fill the url from linkX
    }));
  });

  useEffect(() => {
    setTimeout(() => {
      setLoading(false);
    }, 3000);
  }, []);

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: name,
          text: `check ${name} profile powered by Bharattapp`,
          url: window.location.href,
        });
        // console.log('URL shared successfully');
      } catch (error) {
        // console.error('Error sharing:', error);
      }
    } else {
      // Fallback: Copy URL to clipboard
      try {
        await navigator.clipboard.writeText(currentUrl);
        alert("URL copied to clipboard!");
      } catch (error) {
        // console.log(error);
      }
    }
  };
 
  const downloadVCard = () => {
    // Escape special characters in vCard fields
    const escapeVCard = (str) => {
      return str
        .replace(/,/g, "\\,")
        .replace(/;/g, "\\;")
        .replace(/\n/g, "\\n");
    };

    // Create the vCard data, making sure to properly format and remove extra spaces
    const vCardData = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `FN:${escapeVCard(name)}`,
      `TEL;TYPE=CELL:${number}`,
      "END:VCARD",
    ].join("\n"); // Join all the lines without extra spaces

    // Create the vCard file and trigger download
    const blob = new Blob([vCardData], { type: "text/vcard" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${name.replace(/\s+/g, "_")}.vcf`; // Replace spaces with underscores in filename
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url); // Clean up
  };

  return (
    <>
      <div className="w-full mac:w-[40%] mx-auto bg-[#121212] mac:pb-0 ">
        {loading && <WelcomeScreen />}
        <div className=" w-full mac:w-[40%] h-[20%] flex justify-center absolute top-[50vmin] sh:h-[11.5rem] mac:top-[10vw] z-20 ">
          <div className="w-32 h-32  rounded-full">
            {profilePicture ? (
              <img
                src={profilePicture}
                alt="Profile Picture"
                className="w-full h-full rounded-full object-cover shadow-lg"
              />
            ) : (
              <div className="w-full h-full bg-[#121212] rounded-full flex items-center justify-center border-4 border-white">
                <p className="text-gray-500 text-center">Profile Pic</p>
              </div>
            )}
          </div>
        </div>

        <div className="mac:h-[15vw] relative top-0 rounded-sm">
          {coverPhoto ? (
            <div className="">
              <img
                src={coverPhoto}
                alt="Cover Photo"
                className="w-full h-full mac:h-[15vw] object-cover"
              />
              <div class="absolute inset-0 bg-gradient-to-b from-transparent to-[#121212] opacity-100"></div>
            </div>
          ) : (
            <div className="w-full aspect-[4/3] bg-[#121212] flex items-center justify-center rounded-b-2xl">
              <p className="text-gray-500">Cover Photo</p>
            </div>
          )}
        </div>

        <div className="sh:h-[70%] h-[90%] mac:h-[90%] mac:w-[70%] mx-auto bg-[#121212] flex-col w-full justify-center ">
          <div className=" w-full mac:w-[100%]  mac:h-[32%] z-10 flex justify-center rounded-3xl">
            <div
              className=" relative flex flex-col justify-center w-[80%] mac:w-[95%] rounded-xl"
              style={{
                background:
                  "linear-gradient(100deg, rgba(36,36,36,1) 60%, rgba(255,117,47,0.2139705882352942) 100%)",
              }}
            >
              <div className=" mac:mt-[5%] h-fit pt-10 pb-6 flex flex-col items-center ">
                <h2 className="text-2xl font-bold text-[#fff9f5] text-center proxima tracking-[1px] mac:mt-6 mt-4">
                  {name}
                </h2>
                <p className="w-[80%] text-wrap break-words leading-4 px-2  mac:h-[3.5rem] text-center text-[#e7d8d0] proxima text-md mt-2 ">
                  {bio}
                </p>
                <div className="flex w-full items-center justify-center gap-3 mt-2 ">
                  <button
                    onClick={downloadVCard}
                    className="p-2 w-[40%] rounded-[0.2rem] whitespace-nowrap shadow-lg  mt-2 text-white bg-[#dd5201] hover:bg-[#FF4400] transition-all duration-450 text-sm proxima"
                  >
                    Add to contacts
                  </button>
                  <button
                    onClick={handleShare}
                    className="p-2 w-[40%] rounded-[0.2rem] whitespace-nowrap shadow-lg mt-2 text-white bg-[#dd5201] hover:bg-[#FF4400] transition-all duration-450 text-sm proxima"
                  >
                    Share Profile
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="mx-auto  py-4 w-[80%] h-[70%] mac:h-[50%] sh:h-[60%] grid grid-cols-3 grid-rows-3 gap-4 mac:gap-8 mac:mt-8">
            {socialLinks.map((link, index) => {
              const platformData = socialPlatforms[link.platform];

              if (!platformData) {
                return null; // Skip if the platform is not found
              }
              const PlatformIcon = socialPlatforms[link.platform]["image"];
              const PlatformName = platformData.name;

              return (
                <div
                  key={index}
                  className="flex  flex-col items-center justify-center rounded-lg shadow-dark py-2 h-fit"
                >
                  <a
                    href={
                      link.platform != "Phone" &&
                      link.platform != "Whatsapp" &&
                      link.platform != "Email"
                        ? link.url
                        : link.platform === "Phone"
                        ? `tel:${link.url}`
                        : link.platform === "Whatsapp"
                        ? `https://wa.me/91${link.url}?text=Hey%20there
`
                        : `mailto:${link.url}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-700 text-sm"
                  >
                    {PlatformIcon && (
                      <img
                        src={PlatformIcon}
                        className={`w-full max-w-[50%] mx-auto filter drop-shadow-lg`}
                      />
                    )}
                  </a>
                  <div className="text-sm mt-1 proxima text-white">
                    {PlatformName}
                  </div>
                </div>
              );
            })}
            {socialLinks[0]["platform"] === "" && <div
                  
                  className="flex flex-col items-center justify-center rounded-lg shadow-dark py-2 h-fit"
                >
                  <a
                    href="#"
                    target="_blank"
                    className="text-gray-700 text-sm"
                  >
                    
                      <img
                        src="/Logo.png"
                        className={`w-full max-w-[50%] mx-auto filter drop-shadow-lg`}
                      />
                   
                  </a>
                  <div className="text-sm mt-1 proxima text-white">
                    app
                  </div>
                </div>}
          </div>
          <div className="w-full flex mac:hidden justify-center bg-[#242424] py-4 mac:h-[10%] items-end mac:mt-10">
            <div className="proxima text-white">
              <span> {name} | </span>{" "}
              <span className="text-[#ff5f1b]">Powered By Bharattapp</span>
            </div>
          </div>
        </div>
        <div className="w-full mac:flex hidden justify-center bg-[#242424] py-4 mac:h-[10%] items-end mac:mt-10">
            <div className="proxima text-white">
              <span> {name} | </span>{" "}
              <span className="text-[#ff5f1b]">Powered By Bharattapp</span>
            </div>
          </div>
      </div>
    </>
  );
}
