import { useCallback, useState, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CloudUpload, X, FileText } from "lucide-react";

interface FileUploadProps {
  files: File[];
  onFilesChange: (files: File[]) => void;
  accept?: string | Record<string, string[]>;
  maxSize?: number;
  multiple?: boolean;
}

export function FileUpload({ 
  files, 
  onFilesChange, 
  accept = "*", 
  maxSize = 50 * 1024 * 1024,
  multiple = false 
}: FileUploadProps) {
  const [previews, setPreviews] = useState<Record<string, string>>({});

  useEffect(() => {
    const newPreviews: Record<string, string> = {};
    files.forEach(file => {
      if (file.type.startsWith('image/')) {
        newPreviews[file.name] = URL.createObjectURL(file);
      }
    });

    setPreviews(newPreviews);

    // Cleanup function to revoke URLs on unmount or when files change
    return () => {
      Object.values(newPreviews).forEach(url => URL.revokeObjectURL(url));
    };
  }, [files]);
  
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (multiple) {
      onFilesChange([...files, ...acceptedFiles]);
    } else {
      onFilesChange(acceptedFiles.slice(0, 1));
    }
  }, [files, onFilesChange, multiple]);

  const getAcceptConfig = () => {
    if (accept === "*") return undefined;
    if (typeof accept === "object") return accept;
    return undefined; // fallback for string accepts
  };

  const { getRootProps, getInputProps, isDragActive, fileRejections, open } = useDropzone({
    onDrop,
    accept: getAcceptConfig(),
    maxSize,
    multiple,
    noClick: true,
  });

  const removeFile = (index: number) => {
    const newFiles = files.filter((_, i) => i !== index);
    onFilesChange(newFiles);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <div className="h-full w-full">
      {/* Drop Zone */}
      <div
        {...getRootProps()}
        onClick={() => {
          if (files.length === 0) {
            open();
          }
        }}
        className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors relative ${
          isDragActive
            ? "border-primary bg-primary/5"
            : "border-gray-300 hover:border-primary/50"
          } h-full w-full flex flex-col items-center justify-center`}
      >
        <input {...getInputProps()} />
        {files.length > 0 && previews[files[0].name] ? (
          <div className="relative w-full h-full group flex items-center justify-center">
            <img
              src={previews[files[0].name]}
              alt={files[0].name}
              className="w-full h-full object-contain rounded-md"
            />
            {/* Overlay */}
            <div
              className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              onClick={(e) => {
                e.stopPropagation(); // prevent opening file dialog
                open();
              }}
            >
              <Button
                variant="secondary"
                size="sm"
              >
                Change file
              </Button>
            </div>
          </div>
        ) : files.length > 0 ? (
           <div className="relative w-full h-full group flex flex-col items-center justify-center p-4">
             <FileText className="h-16 w-16 text-gray-400" />
             <p className="text-sm mt-2 text-gray-600 truncate">{files[0].name}</p>
             <div
               className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-300"
               onClick={(e) => {
                 e.stopPropagation();
                 open();
               }}
             >
               <Button
                 variant="secondary"
                 size="sm"
               >
                 Change file
               </Button>
             </div>
           </div>
        ) : (
          <>
            <div className="mx-auto h-12 w-12 text-gray-400 mb-4">
              <CloudUpload className="w-full h-full" />
            </div>
            <div className="text-sm text-gray-600">
              <span className="font-medium text-primary">Click to upload</span>
              <span> or drag and drop</span>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              {accept === "*"
                ? `Files up to ${formatFileSize(maxSize)}`
                : `Supported files up to ${formatFileSize(maxSize)}`}
            </p>
          </>
        )}
      </div>

      {/* File Rejections */}
      {fileRejections.length > 0 && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <h4 className="text-sm font-medium text-red-800 mb-2">Upload Errors:</h4>
          <ul className="text-sm text-red-700 space-y-1">
            {fileRejections.map(({ file, errors }) => (
              <li key={file.name}>
                {file.name}: {errors.map(e => e.message).join(', ')}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
