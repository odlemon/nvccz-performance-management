"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Button, Loading } from "../../../components"
import AssetsUploader from "./AssetsUploader"
import { getDownloadURL, getStorage, ref, uploadBytesResumable } from "firebase/storage"
import { app } from "../../../utils/firebase"
import { MdLink, MdDescription, MdCloudUpload, MdTrendingUp } from "react-icons/md"

const uploadFile = async (file, onProgress) => {
  const storage = getStorage(app)
  const name = new Date().getTime() + file.name
  const storageRef = ref(storage, name)
  const uploadTask = uploadBytesResumable(storageRef, file)

  return new Promise((resolve, reject) => {
    uploadTask.on(
      "state_changed",
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100
        onProgress && onProgress(progress)
      },
      (error) => {
        reject(error)
      },
      () => {
        getDownloadURL(uploadTask.snapshot.ref)
          .then((downloadURL) => {
            resolve(downloadURL)
          })
          .catch((error) => {
            reject(error)
          })
      },
    )
  })
}

const ReviewRequestForm = ({
  kpi,
  kpiValue,
  setKpiValue,
  text,
  setText,
  formErrors,
  setFormErrors,
  isValueValid,
  handleKpiValueChange,
  handleTextChange,
  isLoading,
  onSubmit,
  selected,
}) => {
  const [link, setLink] = useState("")
  const [assets, setAssets] = useState([])
  const [existingAssets, setExistingAssets] = useState([])
  const [fileUploadProgress, setFileUploadProgress] = useState({})
  const [uploading, setUploading] = useState(false)

  const handleLinkChange = (e) => {
    setLink(e.target.value)
  }

  const handleSubmit = async () => {
    // Validate form first
    if (!validateForm()) {
      return
    }

    setUploading(true)
    const uploadedFileURLs = []

    try {
      // Upload all files in parallel with progress tracking
      if (assets.length > 0) {
        const uploadPromises = assets.map(async (file) => {
          const url = await uploadFile(file, (progress) => {
            setFileUploadProgress((prev) => ({
              ...prev,
              [file.name]: progress,
            }))
          })
          uploadedFileURLs.push(url)
          return url
        })

        await Promise.all(uploadPromises)
      }

      // Call the parent onSubmit with all the data
      onSubmit({
        link,
        assets: uploadedFileURLs,
        type: selected?.toLowerCase(),
      })

      // Reset form
      setLink("")
      setAssets([])
      setExistingAssets([])
    } catch (error) {
      console.error("Error uploading files:", error)
      toast.error("Error uploading files. Please try again.")
    } finally {
      setUploading(false)
    }
  }

  const validateForm = () => {
    const errors = {
      kpiValue: !kpiValue,
      text: !text,
    }

    setFormErrors(errors)

    if (errors.kpiValue) {
      toast.error("Please enter a value")
    }

    if (errors.text) {
      toast.error("Please enter activity details")
    }

    return !errors.kpiValue && !errors.text && isValueValid
  }

  return (
    <div className="w-full bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-50 to-green-50 px-4 sm:px-6 py-4 border-b border-emerald-100">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
            <MdTrendingUp className="w-5 h-5 text-white" />
          </div>
          <div>
            <h4 className="text-gray-900 font-bold text-lg">Submit Progress</h4>
            <p className="text-gray-600 text-sm">Request review for your achievements</p>
          </div>
        </div>
      </div>

      {/* Form Content */}
      <div className="p-4 sm:p-6 space-y-5 sm:space-y-6">
        {kpi && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <MdTrendingUp className="w-5 h-5 text-emerald-600" />
              <label className="text-gray-800 font-semibold">
                {kpi.type === "Metric" ? "Value Achieved" : "Percentage Value Achieved"}
                <span className="text-red-500 ml-1">*</span>
              </label>
            </div>
            <div className="relative">
              <input
                type="number"
                step="0.01"
                value={kpiValue}
                onChange={handleKpiValueChange}
                placeholder={`Enter ${kpi.type === "Metric" ? "value" : "percentage"}`}
                className={`w-full px-4 py-3 border-2 rounded-lg transition-all duration-200 focus:outline-none ${
                  formErrors.kpiValue
                    ? "border-red-300 focus:border-red-500 bg-red-50"
                    : "border-gray-200 focus:border-emerald-400 focus:bg-emerald-50"
                } ${!isValueValid ? "border-red-300 bg-red-50" : ""}`}
                required
              />
              {kpi.type === "Percentage" && (
                <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 font-medium">%</span>
              )}
            </div>
            {formErrors.kpiValue && (
              <p className="text-red-500 text-sm flex items-center gap-1">
                <span className="w-4 h-4 bg-red-500 rounded-full flex items-center justify-center text-white text-xs">
                  !
                </span>
                This field is required
              </p>
            )}
            {!isValueValid && kpiValue && (
              <p className="text-red-500 text-sm flex items-center gap-1">
                <span className="w-4 h-4 bg-red-500 rounded-full flex items-center justify-center text-white text-xs">
                  !
                </span>
                Invalid value entered
              </p>
            )}
          </div>
        )}

        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <MdLink className="w-5 h-5 text-emerald-600" />
            <label className="text-gray-800 font-semibold">Reference Link</label>
            <span className="text-gray-500 text-sm">(Optional)</span>
          </div>
          <input
            type="url"
            value={link}
            onChange={handleLinkChange}
            placeholder="https://example.com"
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg transition-all duration-200 focus:outline-none focus:border-emerald-400 focus:bg-emerald-50"
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <MdDescription className="w-5 h-5 text-emerald-600" />
            <label className="text-gray-800 font-semibold">
              Activity Details
              <span className="text-red-500 ml-1">*</span>
            </label>
          </div>
          <textarea
            rows={5}
            value={text}
            onChange={handleTextChange}
            placeholder="Describe your progress, achievements, and any relevant details..."
            className={`w-full px-4 py-3 border-2 rounded-lg transition-all duration-200 focus:outline-none resize-none ${
              formErrors.text
                ? "border-red-300 focus:border-red-500 bg-red-50"
                : "border-gray-200 focus:border-emerald-400 focus:bg-emerald-50"
            }`}
            required
          />
          {formErrors.text && (
            <p className="text-red-500 text-sm flex items-center gap-1">
              <span className="w-4 h-4 bg-red-500 rounded-full flex items-center justify-center text-white text-xs">
                !
              </span>
              This field is required
            </p>
          )}
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <MdCloudUpload className="w-5 h-5 text-emerald-600" />
            <label className="text-gray-800 font-semibold">Supporting Files</label>
            <span className="text-gray-500 text-sm">(Optional)</span>
          </div>
          <div className="bg-gray-50 rounded-lg p-4 border-2 border-dashed border-gray-200">
            <AssetsUploader
              assets={assets}
              setAssets={setAssets}
              existingAssets={existingAssets}
              setExistingAssets={setExistingAssets}
              fileUploadProgress={fileUploadProgress}
              uploading={uploading}
            />
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-4 border-t border-gray-100">
          {isLoading || uploading ? (
            <div className="flex items-center justify-center py-3">
              <Loading />
              <span className="ml-3 text-gray-600">{uploading ? "Uploading files..." : "Submitting request..."}</span>
            </div>
          ) : (
            <Button
              type="button"
              label="Submit for Review"
              onClick={handleSubmit}
              className={`w-full py-3 px-6 rounded-lg font-semibold transition-all duration-200 ${
                !isValueValid
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : "bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-600 hover:to-green-600 text-white shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              }`}
              disabled={!isValueValid}
            />
          )}
        </div>
      </div>
    </div>
  )
}

export default ReviewRequestForm
