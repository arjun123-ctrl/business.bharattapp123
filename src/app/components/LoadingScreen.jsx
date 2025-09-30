const LoadingScreen = () => {
    return (
      <div className="fixed inset-0 flex items-center justify-center z-50 bg-yellow-100">
        <div className="text-center">
          {/* Logo Image */}
          <div className="animate-pulse">
            <img
              src="/Logo.png"
              alt="bharattap logo"
              width={150}
              height={150}
              className="mx-auto mb-4"
            />
          </div>
          {/* Loading Animation */}
          <img
            src="/loading.gif"
            width={150}
            height={150}
            alt="loading animation"
          />
        </div>
      </div>
    );
  };
  
  export default LoadingScreen;
  