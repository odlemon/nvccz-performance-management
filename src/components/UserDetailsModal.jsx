"use client"

import { useEffect, useState } from "react"
import { useGetPerformanceRatingQuery } from "../redux/slices/api/taskApiSlice"
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, Cell, CartesianGrid } from "recharts"
import jsPDF from "jspdf"
import DatePicker from "react-datepicker"
import { useGetBranchesQuery } from "../redux/slices/api/branchApiSlice"
import "react-datepicker/dist/react-datepicker.css"
import Spinner from "./Spinner"
import "jspdf-autotable"
import {
  useUpdateCommentMutation,
  useDeleteSnapshotMutation,
  useUpdateFeedbackMutation,
  useSendNotificationMutation,
} from "../redux/slices/api/userApiSlice"
import { toast } from "sonner"
import { toPng } from "html-to-image"

const UserDetailsModal = ({ open, setOpen, userData }) => {
  const [startDate, setStartDate] = useState(null)
  const [endDate, setEndDate] = useState(null)
  const [filteredData, setFilteredData] = useState(null)
  const { data: branches = [] } = useGetBranchesQuery()
  const [comment, setComment] = useState(userData?.comment || "")
  const [updateComment, { isLoading: isUpdating }] = useUpdateCommentMutation()
  const [updateFeedback] = useUpdateFeedbackMutation()
  const [deleteSnapshot] = useDeleteSnapshotMutation()
  const [notify] = useSendNotificationMutation()
  const [isExporting, setIsExporting] = useState(false)

  const [feedback, setFeedback] = useState(userData?.feedbckComment || "")
  const [developmentalAreas, setdevelopmentalAreas] = useState(userData?.developmentalAreas || "")

  useEffect(() => {
    setFeedback(userData?.feedbackComment || "")
  }, [userData])

  useEffect(() => {
    setdevelopmentalAreas(userData?.developmentalAreas || "")
  }, [userData])

  const handleFeedbackChange = (e) => {
    setFeedback(e.target.value)
  }

  const handledDevelopmentalAreasChange = (e) => {
    setdevelopmentalAreas(e.target.value)
  }

  useEffect(() => {
    setComment(userData?.comment || "")
  }, [userData])

  const handleCommentChange = (e) => {
    setComment(e.target.value)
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

  const exportToPDF = async () => {
    try {
      setIsExporting(true)
      const input = document.getElementById("content")

      // Convert DOM to PNG using html-to-image
      const imgData = await toPng(input, {
        quality: 1.0,
        pixelRatio: 2,
        backgroundColor: "#ffffff",
      })

      const pdf = new jsPDF("p", "mm", "a4")
      const pdfWidth = pdf.internal.pageSize.getWidth()
      const imgProps = pdf.getImageProperties(imgData)
      const imgWidth = pdfWidth - 20
      const imgHeight = (imgProps.height * imgWidth) / imgProps.width

      // Add the title
      pdf.setFontSize(18)
      pdf.setTextColor(0, 0, 0)
      const title = `Employee Report for ${userData?.name}`
      pdf.text(title, 55, 20)
      const branchName = getBranchName(branches, userData?.branch)

      // Add branch info
      pdf.setFontSize(12)
      pdf.text(`Branch: ${branchName}`, 10, 30)

      // Add date range or all-time
      const dateText =
        startDate && endDate
          ? `Between: ${startDate.toLocaleDateString()} and ${endDate.toLocaleDateString()}`
          : "Between: All Time"
      pdf.text(dateText, pdfWidth - (pdf.getStringUnitWidth(dateText) * pdf.internal.getFontSize()) / 2 - 10, 30)

      // Add department
      pdf.text(`Department: ${userData?.department}`, 10, 35)

      // Add image from html-to-image
      pdf.addImage(imgData, "PNG", 10, 47, imgWidth, imgHeight)

      // Format current date
      const options = { day: "numeric", month: "long", year: "numeric" }
      const currentDate = new Date().toLocaleDateString("en-US", options)

      // Calculate the Y position for the bottom section
      const bottomYPosition = 250 // Adjust this value as needed

      // Add comments and feedback at the bottom
      if (comment) {
        pdf.setFontSize(12)
        const splitComment = pdf.splitTextToSize(`Performance Evaluation: ${comment}`, pdfWidth - 20)
        pdf.text(splitComment, 10, bottomYPosition + 10)
      }

      if (developmentalAreas) {
        pdf.setFontSize(12)
        const splitDevelopmentalAreas = pdf.splitTextToSize(`Developmental Areas: ${developmentalAreas}`, pdfWidth - 20)
        pdf.text(splitDevelopmentalAreas, 10, bottomYPosition + 15)
      }

      if (feedback) {
        pdf.setFontSize(12)
        const splitFeedback = pdf.splitTextToSize(`Employee Comment: ${feedback}`, pdfWidth - 20)
        pdf.text(splitFeedback, 10, bottomYPosition + 20)
      }

      const totalRating = performanceData?.performance?.totalRating || "N/A"
      pdf.setFontSize(10)
      pdf.text(`Total Rating for Metric Objectives: ${totalRating}`, 10, bottomYPosition + 25)

      const totalPercentage = performanceData?.performance?.totalPercentage || "N/A"
      pdf.setFontSize(10)
      pdf.text(`Number for Percentage Objectives: ${totalPercentage}`, 10, bottomYPosition + 30)
      // Add printed date and admin info
      pdf.setFontSize(10)
      pdf.text(`Report Printed: ${currentDate}`, 10, bottomYPosition + 35) // Adjust Y position for printed date
      pdf.text(`Printed By: Admin`, 10, bottomYPosition + 40) // Adjust Y position for admin info

      // Calculate progress for each task
      const totalTasks = performanceData?.performance?.tasks.length || 0
      const completedTasks = performanceData?.performance?.tasks.filter((task) => task.stage === "completed").length
      const overdueTasks = performanceData?.performance?.tasks.filter((task) => task.stage === "overdue").length

      const calculateProgress = (completedTasks, overdueTasks, totalTasks) => {
        if (totalTasks === 0) return "N/A"
        return ((completedTasks / totalTasks) * 100 - ((overdueTasks / totalTasks) * 100) / 2).toFixed(2) + "%"
      }

      // Task table data
      const tableData =
        performanceData?.performance?.tasks.map((task) => [
          task.name || "N/A",
          task.kpiName || "N/A",
          task.stage || "N/A",
          calculateProgress(task.stage === "completed" ? 1 : 0, task.stage === "overdue" ? 1 : 0, 1),
          task.rating || "N/A", // Handle undefined rating
        ]) || []

      // Add table
      pdf.autoTable({
        startY: 40 + imgHeight + 20,
        head: [["Objective Name", "KPI", "Status", "Progress", "Rating"]],
        body: tableData,
        theme: "grid",
        headStyles: { fillColor: [83, 219, 122] },
      })

      const formattedFilename = `Performance Report for ${userData?.name} as at ${currentDate}.pdf`

      // Save PDF with the formatted filename
      pdf.save(formattedFilename)

      await clearSnapshot()
      await sendNotification()
      setdevelopmentalAreas("")
      setComment("")
      setFeedback("")

      toast.success("Report exported successfully")
    } catch (error) {
      console.error("Error generating PDF:", error)
      toast.error("Failed to export report")
    } finally {
      setIsExporting(false)
    }
  }

  const saveComment = async () => {
    if (userData?.comment) {
      toast.error("This employee is currently being reviewed")
      return
    }

    try {
      await updateComment({ _id: userData._id, comment, developmentalAreas }).unwrap()
      toast.success("Comment saved successfully")
    } catch (error) {
      toast.error("Failed to save comment")
    }
  }

  const clearSnapshot = async () => {
    await deleteSnapshot({ _id: userData._id }).unwrap()
  }

  const sendNotification = async () => {
    await notify({ _id: userData._id }).unwrap()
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

  const statusIcons = {
    completed: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
      </svg>
    ),
    "in progress": (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
    started: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
        />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    todo: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
        />
      </svg>
    ),
    overdue: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden">
        {/* Decorative top bar */}
        <div className="h-2 bg-gradient-to-r from-green-400 via-green-500 to-green-400"></div>

        {/* Header */}
        <div className="relative px-6 py-5 flex justify-between items-center border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center">
            <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mr-4">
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
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800 dark:text-white">Performance Rating</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">{userData?.name}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={saveComment}
              disabled={isUpdating}
              className="p-2 rounded-full bg-green-50 hover:bg-green-100 text-green-600 transition-colors duration-200"
              title="Save Comments"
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
                  d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"
                />
              </svg>
            </button>

            <button
              onClick={exportToPDF}
              disabled={isExporting}
              className="p-2 rounded-full bg-blue-50 hover:bg-blue-100 text-blue-600 transition-colors duration-200"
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
                    d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              )}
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

        <div className="overflow-y-auto max-h-[calc(90vh-4rem)]">
          <div className="p-6">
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
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 text-indigo-600 dark:text-indigo-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Filter by Date Range</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-7 gap-4 items-end">
                <div className="md:col-span-3">
                  <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Start Date</label>
                  <DatePicker
                    selected={startDate}
                    onChange={(date) => setStartDate(date)}
                    dateFormat="yyyy-MM-dd"
                    className="w-full p-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholderText="Select start date"
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">End Date</label>
                  <DatePicker
                    selected={endDate}
                    onChange={(date) => setEndDate(date)}
                    dateFormat="yyyy-MM-dd"
                    className="w-full p-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholderText="Select end date"
                  />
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

            {/* Performance Data */}
            <div id="content" className="mb-6">
              {isLoading ? (
                <div className="flex justify-center items-center h-64 bg-white dark:bg-gray-700 rounded-xl shadow-sm border border-gray-100 dark:border-gray-600 p-6">
                  <Spinner />
                </div>
              ) : isError ? (
                <div className="bg-red-50 dark:bg-red-900/20 p-6 rounded-xl border border-red-100 dark:border-red-800/30 text-red-600 dark:text-red-400 text-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-12 w-12 mx-auto mb-3 text-red-500 dark:text-red-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <h3 className="text-lg font-medium mb-2">Error loading performance data</h3>
                  <p>Please try again or contact support if the problem persists.</p>
                </div>
              ) : (
                <div className="bg-white dark:bg-gray-700 rounded-xl shadow-sm border border-gray-100 dark:border-gray-600 p-6">
                  <div className="flex items-center mb-6">
                    <div className="w-8 h-8 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center mr-3">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5 text-green-600 dark:text-green-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                        />
                      </svg>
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
                        <span className="mr-1.5">{statusIcons[status]}</span>
                        <span className="capitalize">{status}</span>
                        <span className="ml-1.5 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 px-1.5 py-0.5 rounded-full text-xs">
                          {statusCounts?.[status] || 0}
                        </span>
                      </div>
                    ))}
                  </div>

                  {chartData.length > 0 ? (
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
                      <p className="text-gray-600 dark:text-gray-300 font-medium">No objectives data available</p>
                      <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
                        {userData?.name} does not have any objectives yet
                      </p>
                    </div>
                  )}
                </div>
              )}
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
                  onChange={handledDevelopmentalAreasChange}
                  className="w-full h-32 p-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
                  placeholder="Enter performance evaluation..."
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
                  onChange={handleCommentChange}
                  className="w-full h-32 p-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
                  placeholder="Enter developmental areas..."
                />
              </div>
            </div>

            <div className="bg-white dark:bg-gray-700 rounded-xl shadow-sm border border-gray-100 dark:border-gray-600 p-5 mb-6">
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
                className="w-full h-24 p-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-500 dark:text-gray-400 resize-none"
                placeholder="Employee comments will appear here..."
                disabled
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default UserDetailsModal