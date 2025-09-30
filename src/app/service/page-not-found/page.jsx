// pages/404.js;

export default function Custom404() {
  return (
    <div className="bg-white min-h-screen flex flex-col items-center justify-start py-6 px-4">
      {/* Banner Section */}
      <div className="w-full max-w-3xl mb-6 bg-green-100 border border-green-300 rounded-lg shadow-sm p-4 text-center">
        <p className="text-sm md:text-base text-gray-700 mt-1">
          Watch the video guide below to complete the activation process
        </p>
      </div>

      {/* Video Section */}
      <div className="w-full max-w-3xl mb-8">
        <iframe
          src="https://drive.google.com/file/d/19mmuYGUwq8qgVktlaZMz78Il4fn5ytR0/preview"
          className="block w-full h-auto rounded-xl shadow-lg border border-white/10"
          allow="autoplay"
        ></iframe>
      </div>

      {/* QR Not Active Section */}
      <div className="text-center">
        <img
          src="/404.gif"
          alt="404 Not Found"
          className="w-64 h-64 mx-auto mb-6"
        />
        <h1 className="text-4xl font-bold text-gray-800">QR Not Active</h1>
        <p className="text-lg text-gray-600 mt-2">
          It seems like no link is set to QR.
        </p>
        <div className="text-black flex flex-col gap-2">
          <a className="p-2 border-2 border-green-600 rounded-lg" href="/">
            Click here to activate
          </a>
        </div>
      </div>
    </div>
  );
}
