"use client"

import { File, ImageIcon, Upload, X } from "lucide-react"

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

const AssetsSection = ({
  assets,
  existingAssets,
  isDragging,
  fileInputRef,
  handleSelect,
  handleDrop,
  handleDragOver,
  handleDragLeave,
  removeNewAsset,
  removeExistingAsset,
  fileUploadProgress,
  uploading,
  isImageUrl,
  isImageFile,
  getFileNameFromUrl,
  getFileIcon,
}) => {
  return (
    <div className="bg-white p-4 sm:p-6 rounded-xl border border-gray-200 shadow-sm mb-8">
      <div className="flex items-center mb-4">
        <div className="w-9 h-9 rounded-full bg-gradient-to-r from-green-500/20 to-green-400/20 flex items-center justify-center mr-3">
          <ImageIcon className="text-green-500 w-5 h-5" />
        </div>
        <h3 className="text-lg font-semibold text-gray-800">Assets & Attachments</h3>
      </div>

      <div
        className={`border-2 border-dashed rounded-lg p-4 sm:p-6 text-center cursor-pointer transition-all duration-200 ${
          isDragging
            ? "border-green-500 bg-gradient-to-r from-green-500/10 to-green-400/10"
            : "border-gray-300 hover:border-green-500 hover:bg-gray-50"
        }`}
        onClick={() => fileInputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={handleSelect}
          accept=".pdf, .jpg, .jpeg, .png, .doc, .docx, .xls, .xlsx"
          multiple={true}
        />
        <Upload className="mx-auto h-10 w-10 sm:h-12 sm:w-12 text-gray-400" />
        <div className="mt-3 sm:mt-4">
          <p className="text-sm sm:text-base font-medium text-gray-700">Drag and drop files here, or click to browse</p>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">Supports: PDF, JPG, PNG, DOC, XLS (Max 10MB per file)</p>
        </div>
      </div>

      {/* Asset Preview Section */}
      {(assets.length > 0 || existingAssets.length > 0) && (
        <div className="mt-5 sm:mt-6 space-y-3">
          <h4 className="font-medium text-gray-700 mb-3 flex items-center">
            <File className="w-4 h-4 mr-2 text-green-500" />
            Selected Assets ({existingAssets.length + assets.length})
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Existing Assets */}
            {existingAssets.map((asset, index) => (
              <FilePreview
                key={`existing-${index}`}
                file={asset}
                index={index}
                isExisting={true}
                onRemove={removeExistingAsset}
                fileUploadProgress={fileUploadProgress}
                uploading={uploading}
                isImageUrl={isImageUrl}
                isImageFile={isImageFile}
                getFileNameFromUrl={getFileNameFromUrl}
                getFileIcon={getFileIcon}
              />
            ))}

            {/* New Assets */}
            {Array.from(assets).map((file, index) => (
              <FilePreview
                key={`new-${index}`}
                file={file}
                index={index}
                isExisting={false}
                onRemove={removeNewAsset}
                fileUploadProgress={fileUploadProgress}
                uploading={uploading}
                isImageUrl={isImageUrl}
                isImageFile={isImageFile}
                getFileNameFromUrl={getFileNameFromUrl}
                getFileIcon={getFileIcon}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default AssetsSection
