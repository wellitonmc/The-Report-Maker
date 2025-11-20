import React, { useState } from 'react';
import { Upload, FileAudio, FileVideo, Loader2 } from 'lucide-react';

interface UploadZoneProps {
  onFileSelected: (file: File) => void;
  isProcessing: boolean;
}

export const UploadZone: React.FC<UploadZoneProps> = ({ onFileSelected, isProcessing }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndPass(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndPass(e.target.files[0]);
    }
  };

  const validateAndPass = (file: File) => {
    const validTypes = ['audio/mpeg', 'audio/wav', 'audio/mp3', 'audio/ogg', 'video/mp4', 'video/webm', 'video/quicktime'];
    if (validTypes.includes(file.type)) {
      onFileSelected(file);
    } else {
      alert('Formato não suportado. Por favor envie MP3, WAV, MP4 ou WebM.');
    }
  };

  return (
    <div
      className={`
        relative border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300
        ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-slate-300 bg-white'}
        ${isProcessing ? 'opacity-50 pointer-events-none' : 'hover:border-blue-400'}
      `}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input
        type="file"
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        onChange={handleFileInput}
        accept="audio/*,video/*"
        disabled={isProcessing}
      />
      
      <div className="flex flex-col items-center justify-center space-y-4">
        {isProcessing ? (
          <div className="animate-spin text-blue-600">
            <Loader2 size={48} />
          </div>
        ) : (
          <div className="bg-blue-100 p-4 rounded-full text-blue-600">
            <Upload size={32} />
          </div>
        )}
        
        <div className="space-y-2">
          <h3 className="text-xl font-semibold text-slate-800">
            {isProcessing ? 'Processando arquivo...' : 'Arraste e solte seu arquivo aqui'}
          </h3>
          <p className="text-slate-500 text-sm">
            Ou clique para selecionar. Suporta Áudio e Vídeo.
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs text-slate-400 pt-4">
          <div className="flex items-center gap-1">
            <FileAudio size={14} /> MP3, WAV
          </div>
          <div className="flex items-center gap-1">
            <FileVideo size={14} /> MP4, WebM
          </div>
        </div>
      </div>
    </div>
  );
};