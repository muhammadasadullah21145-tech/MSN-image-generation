
import React from 'react';

export const ASPECT_RATIOS: { label: string; value: string; icon: React.ReactNode }[] = [
  { label: 'Square', value: '1:1', icon: <div className="w-4 h-4 border-2 border-current rounded-sm" /> },
  { label: 'Portrait', value: '3:4', icon: <div className="w-3 h-4 border-2 border-current rounded-sm" /> },
  { label: 'Landscape', value: '4:3', icon: <div className="w-4 h-3 border-2 border-current rounded-sm" /> },
  { label: 'Mobile', value: '9:16', icon: <div className="w-2.5 h-4 border-2 border-current rounded-sm" /> },
  { label: 'Cinematic', value: '16:9', icon: <div className="w-4 h-2.5 border-2 border-current rounded-sm" /> },
];

export const APP_NAME = "MSN App";
export const APP_TAGLINE = "Multi-Style Nano Imaging";

export const LOADING_MESSAGES = [
  "Awakening the Nano Banana...",
  "Consulting the pixel spirits...",
  "Blending colors of the future...",
  "Synthesizing your imagination...",
  "Polishing the final pixels...",
  "Almost there, catching the light..."
];
