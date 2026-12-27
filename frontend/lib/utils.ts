import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// ✅ Dynamic API URL that works with both localhost and IP address
export const API_BASE_URL = (() => {
  // If we have an explicit env var, use it
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL;
  }

  // Otherwise, detect based on current hostname
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;

    // If accessing via IP address, use IP backend
    if (hostname.match(/^\d+\.\d+\.\d+\.\d+$/)) {
      return `http://${hostname}:5000`;
    }

    // If accessing via localhost or 127.0.0.1, use localhost backend
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return 'http://localhost:5000';
    }

    // Fallback to current hostname with port 5000
    return `http://${hostname}:5000`;
  }

  // Server-side rendering fallback
  return 'http://localhost:5000';
})();

