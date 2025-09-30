"use client";
import { useEffect, useState } from 'react';
import Image from 'next/image';

const SplashScreen = () => {
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => {
            setLoading(false);
            window.location.href="/my-products/Home"
        }, 3000); // Show splash screen for 3 seconds

        return () => clearTimeout(timer);
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center  h-screen max-h-screen bg-yellow-100 overflow-y-hidden">
                <div className="text-center">
                    {/* Logo Image */}
                    <div className="animate-pulse">
                        <Image
                            src="/Logo.png"
                            alt="bharattap logo"
                            width={150}
                            height={150}
                            className="mx-auto mb-4"
                        />
                    </div>
                    {/* Loading Animation */}
                    <Image
                        src="/loading.gif"
                        width={150}
                        height={150}
                        alt="loading animation"
                    />
                </div>
            </div>
        );
    }

    return null; // Return null when not loading
};

export default SplashScreen;
