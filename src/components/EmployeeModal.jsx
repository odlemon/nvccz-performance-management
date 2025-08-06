"use client"

import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { useGetPerformanceRatingQuery } from "../redux/slices/api/taskApiSlice"
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, Cell, CartesianGrid } from "recharts"
import jsPDF from "jspdf"
import html2canvas from "html2canvas"
import DatePicker from "react-datepicker"
import { useGetBranchesQuery } from "../redux/slices/api/branchApiSlice"
import "react-datepicker/dist/react-datepicker.css"
import Spinner from "./Spinner"
import "jspdf-autotable"
import {
  useUpdateCommentMutation,
  useDeleteSnapshotMutation,
  useUpdateFeedbackMutation,
  useGetFeedbackMutation,
} from "../redux/slices/api/userApiSlice"
import { toast } from "sonner"
import { FaCalendarAlt, FaChartBar, FaFileExport, FaSave, FaUserEdit } from "react-icons/fa"

const EmployeeModal = ({ open, setOpen, userData, onCommentChange }) => {
  const [startDate, setStartDate] = useState(null)
  const [endDate, setEndDate] = useState(null)
  const [filteredData, setFilteredData] = useState(null)
  const { data: branches = [] } = useGetBranchesQuery()
  const [comment, setComment] = useState("")
  const [updateComment, { isLoading: isUpdating }] = useUpdateCommentMutation()
  const [updateFeedback] = useUpdateFeedbackMutation()
  const [deleteSnapshot] = useDeleteSnapshotMutation()
  const [getFeedback] = useGetFeedbackMutation()
  const [feedback, setFeedback] = useState("")
  const [developmentalAreas, setdevelopmentalAreas] = useState("")
  const [mounted, setMounted] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isExporting, setIsExporting] = useState(false)

  // Handle mounting for portal
  useEffect(() => {
    setMounted(true)
    return () => setMounted(false)
  }, [])

  const getFeedbackComment = async () => {
    try {
      const response = await getFeedback({ _id: userData._id }).unwrap()
      console.log("my data is ", response)
      setFeedback(response.feedbackComment)
      setdevelopmentalAreas(response.developmentalAreas)
      setComment(response.comment) // Set feedback with the response data
    } catch (error) {
      console.error("Error fetching feedback:", error)
      // Handle error as needed
    }
  }

  useEffect(() => {
    getFeedbackComment() // Fetch feedback comment when the component mounts
  }, [userData._id])

  useEffect(() => {
    setFeedback(userData?.feedbackComment || "")
  }, [userData])

  const handleFeedbackChange = (e) => {
    setFeedback(e.target.value)
  }

  useEffect(() => {
    setComment(userData?.comment || "")
  }, [userData])

  const handleCommentChange = (e) => {
    setComment(e.target.value)
    if (onCommentChange) {
      onCommentChange(e.target.value)
    }
  }

  const handleClose = () => {
    resetFilters()
    setOpen(false)
  }

  const getBranchName = (branches, branchId) => {
    const branch = branches.find((b) => b._id === branchId)
    return branch ? branch.name : "Unknown"
  }

  const {
    data: performanceData,
    isLoading,
    isError,
    refetch,
  } = useGetPerformanceRatingQuery(
    {
      userId: userData?._id,
    },
    {
      skip: !open || !userData?._id,
    },
  )

  useEffect(() => {
    if (open && userData?._id) {
      refetch()
    }
  }, [open, userData?._id, refetch])

  useEffect(() => {
    if (performanceData?.performance?.tasks) {
      if (startDate && endDate) {
        const filteredTasks = filterTasksByDateRange(performanceData.performance.tasks)
        const filteredStatusCounts = calculateStatusCounts(filteredTasks)
        const newFilteredData = {
          tasks: filteredTasks,
          statusCounts: filteredStatusCounts,
          totalTasks: filteredTasks.length,
        }
        setFilteredData(newFilteredData)
      } else {
        setFilteredData(null)
      }
    } else {
      setFilteredData(null)
    }
  }, [performanceData, startDate, endDate])

  const filterTasksByDateRange = (tasks) => {
    const start = startDate ? new Date(new Date(startDate).setHours(0, 0, 0, 0)) : null
    const end = endDate ? new Date(new Date(endDate).setHours(23, 59, 59, 999)) : null

    return tasks.filter((task) => {
      const taskDate = new Date(task.created_at)
      if (start && end) {
        return taskDate >= start && taskDate <= end
      } else if (start) {
        return taskDate >= start
      } else if (end) {
        return taskDate <= end
      }
      return true
    })
  }

  const calculateStatusCounts = (tasks) => {
    const counts = {
      completed: 0,
      "in progress": 0,
      started: 0,
      todo: 0,
      overdue: 0,
    }
    tasks.forEach((task) => {
      if (counts.hasOwnProperty(task.stage)) {
        counts[task.stage]++
      }
    })
    return counts
  }

  const statusCounts = filteredData ? filteredData.statusCounts : performanceData?.performance?.statusCounts
  const totalTasks = filteredData ? filteredData.totalTasks : performanceData?.performance?.totalTasks

  const chartData = statusCounts
    ? Object.keys(statusCounts).map((key) => ({
        status: key,
        count: statusCounts[key],
      }))
    : []

  const saveFeedback = async () => {
    try {
      setIsSaving(true)
      await updateFeedback({ _id: userData._id, feedback }).unwrap()
      toast.success("Comment saved successfully")
    } catch (error) {
      toast.error("Failed to save comment")
    } finally {
      setIsSaving(false)
    }
  }

  const exportToPDF = async () => {
    try {
      setIsExporting(true)
      const content = document.getElementById("pdf-content")
      if (!content) return

      // Use higher scale for better quality
      const canvas = await html2canvas(content, {
        scale: 2, // Higher scale for better quality
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff",
      })

      const imgData = canvas.toDataURL("image/png", 1.0) // Use maximum quality

      const pdf = new jsPDF("p", "mm", "a4")
      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = pdf.internal.pageSize.getHeight()
      const imgWidth = canvas.width
      const imgHeight = canvas.height
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight)
      const imgX = (pdfWidth - imgWidth * ratio) / 2
      const imgY = 30

      // Add title with better formatting
      pdf.setFontSize(18)
      pdf.setTextColor(0, 0, 0)
      const title = `Performance Report: ${userData?.name}`
      pdf.text(title, pdfWidth / 2, 15, { align: "center" })

      // Add date if filtered
      if (startDate && endDate) {
        pdf.setFontSize(12)
        const dateRange = `Period: ${startDate.toLocaleDateString()} to ${endDate.toLocaleDateString()}`
        pdf.text(dateRange, pdfWidth / 2, 22, { align: "center" })
      }

      // Add image with better quality
      pdf.addImage(imgData, "PNG", imgX, imgY, imgWidth * ratio, imgHeight * ratio)

      // Add comments section with better formatting
      const yPos = Math.min(imgY + imgHeight * ratio + 10, pdfHeight - 60)

      pdf.setFontSize(14)
      pdf.setTextColor(0, 0, 0)
      pdf.text("Employee Comments", 14, yPos)

      pdf.setFontSize(11)
      pdf.setTextColor(60, 60, 60)
      const feedbackText = feedback || "No comments provided"

      // Handle text wrapping for longer comments
      const splitFeedback = pdf.splitTextToSize(feedbackText, pdfWidth - 28)
      pdf.text(splitFeedback, 14, yPos + 8)

      pdf.save(`Performance_Report_${userData?.name.replace(/\s+/g, "_")}.pdf`)

      toast.success("PDF exported successfully")
    } catch (error) {
      console.error("Error exporting PDF:", error)
      toast.error("Failed to export PDF")
    } finally {
      setIsExporting(false)
    }
  }

  const resetFilters = () => {
    setStartDate(null)
    setEndDate(null)
    setFilteredData(null) // Reset filteredData to trigger re-render
  }

  const statusColors = {
    completed: "#10B981", // Green-500
    "in progress": "#F59E0B", // Amber-500
    started: "#3B82F6", // Blue-500
    todo: "#6366F1", // Indigo-500
    overdue: "#EF4444", // Red-500
  }

  if (!open) return null

  const modalContent = (
    <div className="fixed inset-0 z-[999999] overflow-y-auto bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden relative z-[1000000] flex flex-col">
        {/* Decorative top bar */}
        <div className="h-2 bg-gradient-to-r from-green-400 via-green-500 to-green-400"></div>

        {/* Header */}
        <div className="relative px-6 py-5 flex justify-between items-center border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center">
            <div className="w-12 h-12 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center mr-4">
              <FaUserEdit className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                Individual Performance Rating for <span className="font-bold">{userData?.name}</span>
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={saveFeedback}
              disabled={isSaving}
              className="relative p-2.5 rounded-lg bg-green-50 hover:bg-green-100 text-green-600 transition-colors duration-200 group"
              title="Save Comments"
            >
              {isSaving ? (
                <svg
                  className="animate-spin h-5 w-5"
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
              ) : (
                <FaSave className="h-5 w-5" />
              )}
              <span className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap pointer-events-none">
                Save Comments
              </span>
            </button>

            <button
              onClick={exportToPDF}
              disabled={isExporting}
              className="relative p-2.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 transition-colors duration-200 group"
              title="Export to PDF"
            >
              {isExporting ? (
                <svg
                  className="animate-spin h-5 w-5"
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
              ) : (
                <FaFileExport className="h-5 w-5" />
              )}
              <span className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap pointer-events-none">
                Export to PDF
              </span>
            </button>

            <button
              onClick={handleClose}
              className="p-2 rounded-full bg-gray-50 hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors duration-200"
              title="Close"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="overflow-y-auto flex-1 max-h-[calc(90vh-8rem)]">
          <div className="p-4 md:p-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-white dark:bg-gray-700 rounded-xl shadow-sm border border-gray-100 dark:border-gray-600 p-4 flex items-center">
                <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mr-4 flex-shrink-0">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-green-600 dark:text-green-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                    />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Overall Rating</p>
                  <p className="text-2xl font-bold text-gray-800 dark:text-white">
                    {performanceData?.performance?.overallRating || "0"}
                    <span className="text-sm font-normal text-gray-500 dark:text-gray-400 ml-1">points</span>
                  </p>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-700 rounded-xl shadow-sm border border-gray-100 dark:border-gray-600 p-4 flex items-center">
                <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mr-4 flex-shrink-0">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-blue-600 dark:text-blue-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
                    />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Objectives</p>
                  <p className="text-2xl font-bold text-gray-800 dark:text-white">
                    {totalTasks || "0"}
                    <span className="text-sm font-normal text-gray-500 dark:text-gray-400 ml-1">tasks</span>
                  </p>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-700 rounded-xl shadow-sm border border-gray-100 dark:border-gray-600 p-4 flex items-center">
                <div className="w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center mr-4 flex-shrink-0">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-purple-600 dark:text-purple-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Department</p>
                  <p className="text-lg font-bold text-gray-800 dark:text-white truncate max-w-[180px]">
                    {userData?.department || "Not assigned"}
                  </p>
                </div>
              </div>
            </div>

            {/* Date Filters */}
            <div className="bg-white dark:bg-gray-700 rounded-xl shadow-sm border border-gray-100 dark:border-gray-600 p-5 mb-6">
              <div className="flex items-center mb-4">
                <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center mr-3">
                  <FaCalendarAlt className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Filter by Date Range</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-7 gap-4 items-end">
                <div className="md:col-span-3">
                  <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Start Date</label>
                  <div className="relative">
                    <DatePicker
                      selected={startDate}
                      onChange={(date) => setStartDate(date)}
                      dateFormat="yyyy-MM-dd"
                      className="w-full p-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholderText="Select start date"
                    />
                    <div className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none">
                      <FaCalendarAlt className="h-4 w-4" />
                    </div>
                  </div>
                </div>

                <div className="md:col-span-3">
                  <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">End Date</label>
                  <div className="relative">
                    <DatePicker
                      selected={endDate}
                      onChange={(date) => setEndDate(date)}
                      dateFormat="yyyy-MM-dd"
                      className="w-full p-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholderText="Select end date"
                    />
                    <div className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none">
                      <FaCalendarAlt className="h-4 w-4" />
                    </div>
                  </div>
                </div>

                <div className="md:col-span-1">
                  <button
                    onClick={resetFilters}
                    className="w-full h-[42px] bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-lg transition-colors duration-200 flex items-center justify-center"
                    title="Reset Filters"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            {/* Content for PDF export */}
            <div id="pdf-content" className="mb-6">
              {/* Performance Data */}
              <div className="bg-white dark:bg-gray-700 rounded-xl shadow-sm border border-gray-100 dark:border-gray-600 p-6">
                <div className="flex items-center mb-6">
                  <div className="w-8 h-8 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center mr-3">
                    <FaChartBar className="h-5 w-5 text-green-600 dark:text-green-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Objectives by Status</h3>
                </div>

                {/* Status Badges */}
                <div className="flex flex-wrap gap-3 mb-6">
                  {Object.keys(statusColors).map((status) => (
                    <div
                      key={status}
                      className="flex items-center px-3 py-1.5 rounded-full text-xs font-medium"
                      style={{
                        backgroundColor: `${statusColors[status]}20`,
                        color: statusColors[status],
                      }}
                    >
                      <span className="capitalize">{status}</span>
                      <span className="ml-1.5 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 px-1.5 py-0.5 rounded-full text-xs">
                        {statusCounts?.[status] || 0}
                      </span>
                    </div>
                  ))}
                </div>

                {isLoading ? (
                  <div className="flex flex-col items-center justify-center h-64 bg-gray-50/50 dark:bg-gray-800/50 rounded-lg border border-gray-100 dark:border-gray-700">
                    <Spinner />
                    <h3 className="text-base font-medium text-gray-700 dark:text-gray-300 mt-4">
                      Loading performance data...
                    </h3>
                  </div>
                ) : chartData.length > 0 ? (
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }} barSize={40}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                        <XAxis
                          dataKey="status"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: "#6B7280", fontSize: 12 }}
                          tickFormatter={(value) => value.charAt(0).toUpperCase() + value.slice(1)}
                        />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: "#6B7280", fontSize: 12 }}
                          tickCount={5}
                        />
                        <Tooltip
                          cursor={{ fill: "rgba(229, 231, 235, 0.4)" }}
                          contentStyle={{
                            backgroundColor: "rgba(255, 255, 255, 0.95)",
                            borderRadius: "0.5rem",
                            border: "1px solid #E5E7EB",
                            boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
                            padding: "0.75rem",
                          }}
                          formatter={(value, name, props) => [`${value} objective${value !== 1 ? "s" : ""}`, "Count"]}
                          labelFormatter={(value) => <span className="font-medium capitalize">{value} Status</span>}
                        />
                        <Legend
                          formatter={(value) => "Objective Count"}
                          iconType="circle"
                          wrapperStyle={{ paddingTop: "1rem" }}
                        />
                        <Bar dataKey="count" name="Objective Count" radius={[8, 8, 0, 0]}>
                          {chartData.map((entry, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={statusColors[entry.status]}
                              stroke="rgba(255,255,255,0.3)"
                              strokeWidth={1}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-64 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-12 w-12 text-gray-400 mb-3"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                    <p className="text-gray-600 dark:text-gray-300 font-medium">You do not have objectives yet</p>
                  </div>
                )}
              </div>
            </div>

            {/* Comments Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="bg-white dark:bg-gray-700 rounded-xl shadow-sm border border-gray-100 dark:border-gray-600 p-5">
                <div className="flex items-center mb-4">
                  <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center mr-3">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 text-amber-600 dark:text-amber-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Performance Evaluation</h3>
                </div>
                <textarea
                  value={developmentalAreas}
                  className="w-full border border-gray-300 rounded p-3 h-[100px] resize-none text-sm bg-gray-50 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-300"
                  disabled
                />
              </div>

              <div className="bg-white dark:bg-gray-700 rounded-xl shadow-sm border border-gray-100 dark:border-gray-600 p-5">
                <div className="flex items-center mb-4">
                  <div className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center mr-3">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 text-purple-600 dark:text-purple-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Developmental Areas</h3>
                </div>
                <textarea
                  value={comment}
                  className="w-full border border-gray-300 rounded p-3 h-[100px] resize-none text-sm bg-gray-50 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-300"
                  disabled
                />
              </div>
            </div>

            <div className="bg-white dark:bg-gray-700 rounded-xl shadow-sm border border-gray-100 dark:border-gray-600 p-5 mb-10 md:mb-6">
              <div className="flex items-center mb-4">
                <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mr-3">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 text-blue-600 dark:text-blue-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Employee Comment</h3>
              </div>
              <textarea
                value={feedback}
                onChange={handleFeedbackChange}
                className="w-full p-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none h-[120px] md:h-[100px]"
                placeholder="Add your comments or feedback here..."
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 flex justify-between items-center">
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {startDate && endDate
              ? `Showing data from ${startDate.toLocaleDateString()} to ${endDate.toLocaleDateString()}`
              : "Showing all-time data"}
          </div>
        </div>
      </div>
    </div>
  )

  return mounted ? createPortal(modalContent, document.body) : null
}

export default EmployeeModal
