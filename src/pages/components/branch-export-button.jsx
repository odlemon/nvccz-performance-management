"use client"

import { useState } from "react"
import { FaFileExcel } from "react-icons/fa"
import { BranchExcelReportService } from "./reports/BranchExcelReportService"

export const BranchExportButton = ({ branches, performanceData }) => {
  const [isGenerating, setIsGenerating] = useState(false)

  const handleExport = async () => {
    if (!branches) return
    setIsGenerating(true)

    try {
      await BranchExcelReportService.generateReport(branches, performanceData)
    } catch (error) {
      console.error("Error generating Excel report:", error)
    } finally {
      setTimeout(() => setIsGenerating(false), 1000)
    }
  }

  return (
    <button
      onClick={handleExport}
      disabled={isGenerating || !branches}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors
        ${
          isGenerating || !branches
            ? "bg-gray-300 text-gray-500 cursor-not-allowed"
            : "bg-green-500 text-white hover:bg-green-600"
        }`}
    >
      {isGenerating ? (
        <>
          <svg
            className="animate-spin h-4 w-4 text-white"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
          <span>Generating...</span>
        </>
      ) : (
        <>
          <FaFileExcel className="text-lg" />
          <span>Export to Excel</span>
        </>
      )}
    </button>
  )
}
