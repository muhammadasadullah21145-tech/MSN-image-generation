
import React from 'react';
import { GeneratedImage } from '../types';

interface ImageCardProps {
  image: GeneratedImage;
  onDownload: (url: string, filename: string) => void;
}

const ImageCard: React.FC<ImageCardProps> = ({ image, onDownload }) => {
  return (
    <div className="group relative bg-neutral-900 rounded-2xl overflow-hidden border border-neutral-800 transition-all hover:border-yellow-500/50 hover:shadow-2xl hover:shadow-yellow-500/10">
      <div className={`aspect-[${image.aspectRatio.replace(':', '/')}] overflow-hidden bg-neutral-800`}>
        <img 
          src={image.url} 
          alt={image.prompt} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          loading="lazy"
        />
      </div>
      
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
        <p className="text-sm font-medium text-white line-clamp-2 mb-3">
          {image.prompt}
        </p>
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-neutral-400 bg-neutral-800/80 px-2 py-1 rounded-md">
            {image.aspectRatio}
          </span>
          <button 
            onClick={() => onDownload(image.url, `msn-gen-${image.id}.png`)}
            className="p-2 bg-yellow-500 hover:bg-yellow-400 text-black rounded-full transition-transform hover:scale-110 shadow-lg"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImageCard;
