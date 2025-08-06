"use client"

import { File, ImageIcon, Upload } from "lucide-react"
import { useRef, useState } from "react"
import FilePreview from "./FilePreview"

const AssetsUploader = ({ assets, setAssets, existingAssets, setExistingAssets, fileUploadProgress, uploading }) => {
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef(null)

  const isImageUrl = (url) => {
    return /\.(jpg|jpeg|png|gif|webp)$/i.test(url)
  }

  const isImageFile = (file) => {
    return file.type.startsWith("image/")
  }

  const getFileNameFromUrl = (url) => {
    try {
      const decodedUrl = decodeURIComponent(url)
      return decodedUrl.substring(decodedUrl.lastIndexOf("/") + 1).split("?")[0]
    } catch {
      return "File"
    }
  }

  const getFileIcon = (file, isExisting) => {
    if (isExisting) {
      if (isImageUrl(file)) return null // Will show image preview
      if (file.includes(".pdf")) return <File className="text-red-500" />
      if (file.includes(".doc") || file.includes(".docx")) return <File className="text-blue-500" />
      if (file.includes(".xls") || file.includes(".xlsx")) return <File className="text-green-500" />
      return <File className="text-gray-500" />
    } else {
      if (isImageFile(file)) return null // Will show image preview
      if (file.type === "application/pdf") return <File className="text-red-500" />
      if (file.type.includes("word")) return <File className="text-blue-500" />
      if (file.type.includes("excel") || file.type.includes("spreadsheet")) return <File className="text-green-500" />
      return <File className="text-gray-500" />
    }
  }

  const handleSelect = (e) => {
    const files = Array.from(e.target.files)
    setAssets((prevAssets) => [...prevAssets, ...files])
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const files = Array.from(e.dataTransfer.files)
      setAssets((prevAssets) => [...prevAssets, ...files])
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const removeNewAsset = (index) => {
    setAssets((prevAssets) => prevAssets.filter((_, i) => i !== index))
  }

  const removeExistingAsset = (index) => {
    setExistingAssets((prevAssets) => prevAssets.filter((_, i) => i !== index))
  }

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

export default AssetsUploader
