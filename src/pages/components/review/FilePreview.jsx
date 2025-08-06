"use client"

import { File, X } from "lucide-react"

const FilePreview = ({
  file,
  index,
  isExisting,
  onRemove,
  fileUploadProgress,
  uploading,
  isImageUrl,
  isImageFile,
  getFileNameFromUrl,
  getFileIcon,
}) => {
  const isImage = isExisting ? isImageUrl(file) : isImageFile(file)
  const fileName = isExisting ? getFileNameFromUrl(file) : file.name
  const fileIcon = getFileIcon(file, isExisting)
  const progress = fileUploadProgress[file.name] || 0

  return (
    <div className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 bg-white shadow-sm hover:shadow transition-all duration-200">
      {isImage ? (
        <div className="relative w-12 h-12 rounded-md overflow-hidden border border-gray-200 flex-shrink-0">
          <img
            src={isExisting ? file : URL.createObjectURL(file)}
            alt={fileName}
            className="w-full h-full object-cover"
          />
        </div>
      ) : (
        <div className="w-12 h-12 flex items-center justify-center bg-gray-100 rounded-md border border-gray-200 flex-shrink-0">
          {fileIcon || <File className="w-6 h-6 text-gray-500" />}
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-700 truncate">{fileName}</p>
        {!isExisting && uploading && (
          <div className="w-full mt-1">
            <div className="h-1.5 w-full bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-green-500 to-green-400 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <span className="text-xs text-gray-500 mt-0.5">{Math.round(progress)}%</span>
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={() => onRemove(index)}
        className="text-gray-400 hover:text-red-500 transition-colors duration-200 p-1.5 rounded-full hover:bg-gray-100"
        aria-label="Remove file"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  )
}

export default FilePreview
