"use client";

import { ReactNode } from "react";

export function PhoneMockup({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`relative mx-auto w-full max-w-sm ${className}`}>
      {/* Phone Frame */}
      <div className="relative bg-black rounded-3xl shadow-2xl border-8 border-gray-800 overflow-hidden">
        {/* Notch */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-7 bg-black rounded-b-3xl z-50"></div>
        
        {/* Screen */}
        <div className="bg-white w-full aspect-video overflow-hidden">
          {children}
        </div>
      </div>
      
      {/* Home Indicator */}
      <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-32 h-1 bg-black rounded-full"></div>
    </div>
  );
}
