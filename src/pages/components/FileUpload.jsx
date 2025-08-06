"use client"

import { useState } from "react"
import { FiUpload, FiX } from "react-icons/fi"

const FileUpload = ({ files, setFiles }) => {
  const [dragActive, setDragActive] = useState(false)

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files)
    }
  }

  const handleChange = (e) => {
    e.preventDefault()
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files)
    }
  }

  const handleFiles = (newFiles) => {
    const filesArray = Array.from(newFiles)
    setFiles((prevFiles) => [...prevFiles, ...filesArray])
  }

  const removeFile = (index) => {
    setFiles((prevFiles) => prevFiles.filter((_, i) => i !== index))
  }

  return (
    <div className="w-full">
      <div
        className={`border-2 border-dashed p-4 rounded-md text-center ${
          dragActive ? "border-blue-500 bg-blue-50" : "border-gray-300"
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input type="file" id="file-upload" multiple onChange={handleChange} className="hidden" />
        <label htmlFor="file-upload" className="cursor-pointer">
          <div className="flex flex-col items-center justify-center py-4">
            <FiUpload className="text-gray-500 text-2xl mb-2" />
            <p className="text-gray-600">
              Drag and drop files here or <span className="text-blue-600">browse</span>
            </p>
          </div>
        </label>
      </div>

      {files.length > 0 && (
        <div className="mt-4">
          <p className="font-semibold mb-2">Selected Files:</p>
          <div className="space-y-2">
            {files.map((file, index) => (
              <div key={index} className="flex items-center justify-between bg-gray-100 p-2 rounded">
                <span className="truncate">{file.name}</span>
                <button type="button" onClick={() => removeFile(index)} className="text-red-500 hover:text-red-700">
                  <FiX />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default FileUpload
