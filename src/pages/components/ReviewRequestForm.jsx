"use client"

import { useState } from "react"
import { Button, Loading } from "../components"
import FileUpload from "./FileUpload"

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
}) => {
  const [link, setLink] = useState("")
  const [files, setFiles] = useState([])

  const handleLinkChange = (e) => {
    setLink(e.target.value)
  }

  const handleSubmit = () => {
    onSubmit({ link, files })
  }

  return (
    <div className="w-full">
      <h4 className="text-gray-600 font-semibold text-lg mb-5">Create Review Request</h4>
      <div className="w-full flex flex-wrap gap-5">
        {kpi && (
          <div className="w-full mt-5">
            <label className="block text-gray-600 font-semibold mb-2">
              {kpi.type === "Metric" ? "Value Achieved:" : "Percentage Value Achieved:"}
              <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              step="0.01"
              value={kpiValue}
              onChange={handleKpiValueChange}
              placeholder={`Enter ${kpi.type === "Metric" ? "" : "Percentage"} Value`}
              className={`bg-white w-full border ${
                formErrors.kpiValue ? "border-red-500" : "border-gray-300"
              } outline-none p-4 rounded-md focus:ring-2 ring-blue-500`}
              required
            />
            {formErrors.kpiValue && <p className="text-red-500 text-sm mt-1">This field is required</p>}
          </div>
        )}

        <div className="w-full mt-5">
          <label className="block text-gray-600 font-semibold mb-2">Link (Optional)</label>
          <input
            type="url"
            value={link}
            onChange={handleLinkChange}
            placeholder="https://example.com"
            className="bg-white w-full border border-gray-300 outline-none p-4 rounded-md focus:ring-2 ring-blue-500"
          />
        </div>

        <div className="w-full mt-5">
          <label className="block text-gray-600 font-semibold mb-2">
            Activity Details<span className="text-red-500">*</span>
          </label>
          <textarea
            rows={6}
            value={text}
            onChange={handleTextChange}
            placeholder="Type ......"
            className={`bg-white w-full border ${
              formErrors.text ? "border-red-500" : "border-gray-300"
            } outline-none p-4 rounded-md focus:ring-2 ring-blue-500`}
            required
          ></textarea>
          {formErrors.text && <p className="text-red-500 text-sm mt-1">This field is required</p>}
        </div>

        <div className="w-full mt-5">
          <label className="block text-gray-600 font-semibold mb-2">Attachments (Optional)</label>
          <FileUpload files={files} setFiles={setFiles} />
        </div>

        {isLoading ? (
          <Loading />
        ) : (
          <Button
            type="button"
            label="Submit Request"
            onClick={handleSubmit}
            className={`bg-blue-600 text-white rounded ${!isValueValid ? "opacity-50 cursor-not-allowed" : ""}`}
            disabled={!isValueValid}
          />
        )}
      </div>
    </div>
  )
}

export default ReviewRequestForm
