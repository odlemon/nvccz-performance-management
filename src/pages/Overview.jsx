"use client"

import { useState, useEffect } from "react"
import moment from "moment"
import { useSelector } from "react-redux"
import { Line } from "react-chartjs-2"
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js"
import annotationPlugin from "chartjs-plugin-annotation"
import "jspdf-autotable"
import { usePermissions } from "../utils/PermissionsContext"
import { RevenueTargetModal } from "../components"
import { useGetBranchesQuery } from "../redux/slices/api/branchApiSlice"
import { useGetBranchRevsQuery } from "../redux/slices/api/branchRevenueApiSlice"
import { useDeleteRevenueMutation } from "../redux/slices/api/revenueApiSlice"
import { FaPlus, FaExchangeAlt, FaFileExcel } from "react-icons/fa"
import TargetPerMonthChart from "./target-per-month-chart"
import BranchPerformance from "./branch-performance"
import TargetSelector from "./target-selector"
import TargetMetricsExcelService from "./components/target-metrics-excel-service"

ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, Title, Tooltip, Legend, annotationPlugin)

const Overview = () => {
  const { user } = useSelector((state) => state.auth)
  const { permissions } = usePermissions()
  const { data: branchData, isLoading: branchLoading, refetch, error: branchError } = useGetBranchesQuery()
  const {
    data: branchRevenueData,
    isLoading: branchRevenueLoading,
    error: branchRevenueError,
  } = useGetBranchRevsQuery()

  const [startDate, setStartDate] = useState("2025-01-01")
  const [endDate, setEndDate] = useState("2025-12-31")

  const [startComparisonDate1, setStartComparisonDate1] = useState(
    moment().startOf("year").subtract(1, "year").format("YYYY-MM-DD"),
  )
  const [toDays, setToDays] = useState(3000)
  const [openAddRevenueModal, setOpenAddRevenueModal] = useState(false)
  const { data: targetRevenue, isLoading: revenueLoading } = useGetBranchRevsQuery()
  const [revenueName, setRevenueName] = useState("")
  const [secondTargetName, setSecondTargetName] = useState("")
  const [totalTarget, setTotalTarget] = useState(0)
  const [totalComparisonTarget, setComparisonTotalTarget] = useState(0)
  const [selectedTarget, setSelectedTarget] = useState("")
  const [firstTarget, setFirstTarget] = useState("")
  const [secondTarget, setSecondTarget] = useState("")
  const [branchPerformanceData, setBranchPerformanceData] = useState([])
  const [deleteRevenue] = useDeleteRevenueMutation()
  const [isChartLoading, setIsChartLoading] = useState(true)
  const [isExporting, setIsExporting] = useState(false)
  const [exportSuccess, setExportSuccess] = useState(false)

  const handleAddRevenue = () => {
    setOpenAddRevenueModal(true)
  }

  useEffect(() => {
    try {
      const performance = branchPerformance(selectedTarget)
      setBranchPerformanceData(performance)
    } catch (error) {
      //setBranchError(error);
    } finally {
      //setBranchLoading(false);
    }
  }, [selectedTarget])

  // Simulate loading state for better UX
  useEffect(() => {
    setIsChartLoading(true)
    const timer = setTimeout(() => {
      setIsChartLoading(false)
    }, 800)
    return () => clearTimeout(timer)
  }, [selectedTarget, startDate, endDate, firstTarget, secondTarget])

  // Reset export success message after 3 seconds
  useEffect(() => {
    if (exportSuccess) {
      const timer = setTimeout(() => {
        setExportSuccess(false)
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [exportSuccess])

  const handleDeleteTarget = async (targetId) => {
    try {
      await deleteRevenue(targetId).unwrap()
      const updatedTargets = revenueTargets.filter((target) => target._id !== targetId)
      setRevenueTargets(updatedTargets)
      if (selectedTarget === targetId) {
        setSelectedTarget("")
      }
    } catch (error) {
      console.error("Error deleting target:", error)
    }
  }

  const handleFirstTargetChange = (e) => {
    const selectedTargetId = e.target.value
    setFirstTarget(selectedTargetId)
    const selected = targetRevenue?.data.find((target) => target._id === selectedTargetId)
    if (selected) {
      setComparisonTotalTarget(selected.totalTarget)
    }
  }

  const handleSecondTargetChange = (e) => {
    const selectedTargetId = e.target.value
    setSecondTarget(selectedTargetId)
    const selected = targetRevenue?.data.find((target) => target._id === selectedTargetId)
    if (selected) {
      setSecondTargetName(selected.revenueName)
    }
  }

  useEffect(() => {
    if (selectedTarget) {
      branchPerformance(selectedTarget)
    }
  }, [selectedTarget])

  const [revenueTargets, setRevenueTargets] = useState([])

  useEffect(() => {
    if (targetRevenue) {
      setRevenueTargets(targetRevenue.data || [])
    }
  }, [targetRevenue])

  useEffect(() => {
    if (selectedTarget && targetRevenue?.data) {
      const selected = targetRevenue.data.find((target) => target._id === selectedTarget)
      if (selected) {
        setTotalTarget(selected.totalTarget)
        setRevenueName(selected.revenueName)
      }
    }
  }, [selectedTarget, targetRevenue])

  useEffect(() => {
    if (revenueTargets && revenueTargets.length > 0 && !selectedTarget) {
      const firstTarget = revenueTargets[0]
      setSelectedTarget(firstTarget._id)
      setTotalTarget(firstTarget.totalTarget)
      setRevenueName(firstTarget.revenueName)
    }
  }, [revenueTargets, selectedTarget])

  useEffect(() => {
    if (selectedTarget) {
      const performance = branchPerformance(selectedTarget)
      setBranchPerformanceData(performance)
    }
  }, [selectedTarget, branchData, targetRevenue])

  const getRevenueData = () => {
    if (!selectedTarget || !targetRevenue) {
      return []
    }

    const selected = targetRevenue.data.find((target) => target._id === selectedTarget)

    if (!selected) {
      return []
    }

    const allData = []
    selected.targetBranches.forEach((branch) => {
      branch.achievedHistory.forEach((history) => {
        allData.push({
          date: moment(history.date).format("YYYY-MM-DD"),
          revenue: history.value,
        })
      })
    })

    const sortedData = allData.sort((a, b) => moment(a.date).diff(moment(b.date)))
    return sortedData
  }

  const getFirstRevenueData = () => {
    if (!firstTarget || !targetRevenue) {
      return []
    }

    const selected = targetRevenue.data.find((target) => target._id === firstTarget)

    if (!selected) {
      return []
    }

    const allData = []
    selected.targetBranches.forEach((branch) => {
      branch.achievedHistory.forEach((history) => {
        allData.push({
          date: moment(history.date).format("YYYY-MM-DD"),
          revenue: history.value,
        })
      })
    })

    const sortedData = allData.sort((a, b) => moment(a.date).diff(moment(b.date)))
    return sortedData
  }

  const getSecondRevenueData = () => {
    if (!secondTarget || !targetRevenue) {
      return []
    }

    const selected = targetRevenue.data.find((target) => target._id === secondTarget)

    if (!selected) {
      return []
    }

    const allData = []
    selected.targetBranches.forEach((branch) => {
      branch.achievedHistory.forEach((history) => {
        allData.push({
          date: moment(history.date).format("YYYY-MM-DD"),
          revenue: history.value,
        })
      })
    })

    const sortedData = allData.sort((a, b) => moment(a.date).diff(moment(b.date)))
    return sortedData
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toISOString().split("T")[0]
  }

  const allRevenueData = Array.isArray(branchRevenueData)
    ? branchRevenueData.map((item) => ({
        date: moment(item.date).format("YYYY-MM-DD"),
        revenue: item.revenueAchieved,
      }))
    : []

  const filteredRevenueData = getRevenueData().filter((item) => {
    const date = moment(item.date)
    const isBetween = date.isBetween(startDate, endDate, null, "[]")
    return isBetween
  })

  const endComparisonDate = moment(startComparisonDate1).add(toDays, "days").format("YYYY-MM-DD")

  const filteredComparisonData1 = getFirstRevenueData().filter((item) => {
    const date = moment(item.date)
    const isBetween = date.isBetween(startComparisonDate1, endComparisonDate, null, "[]")
    return isBetween
  })

  const filteredComparisonData2 = getSecondRevenueData().filter((item) => {
    const date = moment(item.date)
    const isBetween = date.isBetween(startComparisonDate1, endComparisonDate, null, "[]")
    return isBetween
  })

  // Get names for the comparison chart
  const firstTargetName = revenueTargets.find((target) => target._id === firstTarget)?.revenueName || "First Target"
  const secondTargetNameForChart =
    revenueTargets.find((target) => target._id === secondTarget)?.revenueName || "Second Target"

  const comparisonData = {
    labels: filteredComparisonData1.map((item) => moment(item.date).format("MMMM")),
    datasets: [
      {
        label: firstTargetName,
        data: filteredComparisonData1.map((item) => item.revenue),
        borderColor: "rgba(16, 185, 129, 1)", // Green-500
        backgroundColor: "rgba(16, 185, 129, 0.1)",
        fill: true,
        tension: 0.4,
        borderWidth: 2,
        pointRadius: 4,
        pointBackgroundColor: "rgba(16, 185, 129, 1)",
        pointBorderColor: "rgba(255, 255, 255, 1)",
      },
      {
        label: secondTargetNameForChart,
        data: filteredComparisonData2.map((item) => item.revenue),
        borderColor: "rgba(239, 68, 68, 1)", // Red-500
        backgroundColor: "rgba(239, 68, 68, 0.1)",
        fill: true,
        tension: 0.4,
        borderWidth: 2,
        pointRadius: 4,
        pointBackgroundColor: "rgba(239, 68, 68, 1)",
        pointBorderColor: "rgba(255, 255, 255, 1)",
      },
    ],
  }

  const comparisonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        align: "end",
        labels: {
          boxWidth: window.innerWidth <= 768 ? 12 : 40,
          usePointStyle: true,
          pointStyle: "circle",
          padding: 20,
          font: {
            size: window.innerWidth <= 768 ? 11 : 13,
            family: "'Inter', sans-serif",
          },
        },
      },
      tooltip: {
        backgroundColor: "rgba(255, 255, 255, 0.95)",
        titleColor: "#111827",
        bodyColor: "#374151",
        borderColor: "#e5e7eb",
        borderWidth: 1,
        padding: 12,
        cornerRadius: 6,
        callbacks: {
          label: (tooltipItem) => {
            const value = tooltipItem.raw
            return `${tooltipItem.dataset.label}: ${value.toLocaleString()}`
          },
        },
      },
      annotation: {
        annotations: {
          targetLine: {
            type: "line",
            yMin: totalComparisonTarget,
            yMax: totalComparisonTarget,
            borderColor: "rgba(79, 70, 229, 0.8)",
            borderWidth: 2,
            borderDash: [6, 4],
            label: {
              content: `Target: ${totalComparisonTarget.toLocaleString()}`,
              enabled: true,
              position: "end",
              backgroundColor: "rgba(79, 70, 229, 0.9)",
              color: "white",
              font: {
                size: window.innerWidth <= 768 ? 10 : 12,
                weight: "bold",
                family: "'Inter', sans-serif",
              },
              padding: 6,
              borderRadius: 4,
            },
          },
        },
      },
    },
    scales: {
      x: {
        grid: {
          display: true,
          drawOnChartArea: true,
          color: "rgba(0, 0, 0, 0.05)",
        },
        ticks: {
          maxRotation: window.innerWidth <= 768 ? 45 : 0,
          minRotation: 0,
          autoSkip: true,
          maxTicksLimit: window.innerWidth <= 768 ? 6 : 12,
          font: {
            size: window.innerWidth <= 768 ? 9 : 11,
            family: "'Inter', sans-serif",
          },
          color: "#6B7280", // Gray-500
        },
      },
      y: {
        beginAtZero: true,
        grid: {
          display: true,
          drawOnChartArea: true,
          color: "rgba(0, 0, 0, 0.05)",
        },
        ticks: {
          maxTicksLimit: window.innerWidth <= 768 ? 5 : 8,
          callback: (value) => {
            // Format numbers with commas for thousands
            return value.toLocaleString()
          },
          font: {
            size: window.innerWidth <= 768 ? 9 : 11,
            family: "'Inter', sans-serif",
          },
          color: "#6B7280", // Gray-500
        },
      },
    },
    interaction: {
      mode: "index",
      intersect: false,
    },
    hover: {
      mode: "index",
      intersect: false,
    },
  }

  const branchPerformance = (selectedTarget) => {
    if (!Array.isArray(branchData) || !selectedTarget) {
      console.error("branchData is undefined or not an array or selectedTarget is not set")
      return []
    }

    // Get revenue data for the selected target
    const revenueData = targetRevenue?.data || []
    const selected = revenueData.find((target) => target._id === selectedTarget)

    if (!selected) {
      console.log("No revenue data available for the selected target.")
      return []
    }

    const branchAchievedMap = {}
    const branchTargetMap = {}

    const branchTargets = selected.targetBranches // Get branches associated with the selected target

    if (!branchTargets || branchTargets.length === 0) {
      console.log("No target branches found for the selected target.")
      return []
    }

    // Iterate over the target branches to compute achieved and target revenue
    branchTargets.forEach((target) => {
      const matchingBranch = branchData.find((branch) => branch._id === target.id)

      if (!matchingBranch) {
        console.log(`No matching branch found for target ID: ${target.id}`)
        return
      }

      const branchName = matchingBranch.name

      // Accumulate achieved revenue
      if (!branchAchievedMap[branchName]) {
        branchAchievedMap[branchName] = 0
      }
      branchAchievedMap[branchName] += target.achieved

      // Accumulate target revenue
      if (!branchTargetMap[branchName]) {
        branchTargetMap[branchName] = 0
      }
      branchTargetMap[branchName] += target.target
    })
    const performanceData = Object.keys(branchAchievedMap).map((branchName) => {
      const achieved = branchAchievedMap[branchName]
      const targetValue = branchTargetMap[branchName]

      let calculationTarget

      // More explicit null/zero checking
      if (targetValue === null || targetValue === undefined || targetValue === 0) {
        calculationTarget = 1
      } else {
        calculationTarget = Number(targetValue) // Ensure it's a number
      }

      const displayTarget = targetValue ?? 0 // Nullish coalescing operator

      const performance = (Number(achieved) / calculationTarget) * 100

      return {
        name: branchName,
        revenueAchieved: achieved,
        revenueTarget: displayTarget,
        performance: isNaN(performance) ? "0.00%" : performance.toFixed(2) + "%",
        performanceValue: isNaN(performance) ? 0 : performance,
      }
    })

    // Sort by performance (highest first)
    return performanceData.sort((a, b) => b.performanceValue - a.performanceValue) || []
  }

  // Comprehensive Excel Export Function
  const exportComprehensiveExcel = async () => {
    if (!targetRevenue?.data || targetRevenue.data.length === 0 || !branchData) {
      alert("No data available to export")
      return
    }

    setIsExporting(true)

    try {
      // Get all targets data
      const allTargets = targetRevenue.data

      // Get comparison data for all targets
      const firstComparisonData = getFirstRevenueData()
      const secondComparisonData = getSecondRevenueData()

      // Generate the comprehensive report
      await TargetMetricsExcelService.generateComprehensiveReport({
        allTargets,
        branchData,
        targetRevenue,
        startDate,
        endDate,
        user,
      })

      // Show success message
      setExportSuccess(true)
    } catch (error) {
      console.error("Error exporting to Excel:", error)
      alert("Error exporting to Excel. Please try again.")
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="py-4 px-2 sm:px-6 bg-gray-50">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6">
        <div>
          <p className="text-2xl sm:text-3xl font-semibold text-gray-700 mb-2 sm:mb-0">
            Good {moment().hour() < 12 ? "morning" : moment().hour() < 18 ? "afternoon" : "evening"},{" "}
            <span className="text-gray-900 font-bold">{user?.name}</span>
          </p>
          <p className="text-sm text-gray-500">Here's an overview of your revenue targets and performance</p>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-4 w-full sm:w-auto mt-4 sm:mt-0">
          <button
            onClick={exportComprehensiveExcel}
            disabled={isExporting || !targetRevenue?.data || targetRevenue.data.length === 0}
            className={`flex items-center justify-center px-4 py-2.5 rounded-lg text-white transition-all duration-200 shadow-sm hover:shadow-md w-full sm:w-auto ${
              isExporting || !targetRevenue?.data || targetRevenue.data.length === 0
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-green-500 hover:bg-green-600"
            }`}
          >
            {isExporting ? (
              <div className="flex items-center">
                <div className="w-5 h-5 mr-2 relative">
                  <div className="absolute top-0 left-0 w-full h-full rounded-full border-2 border-t-white border-r-transparent border-b-transparent border-l-transparent animate-spin"></div>
                  <div className="absolute top-0 left-0 w-full h-full rounded-full border-2 border-t-transparent border-r-white border-b-white border-l-transparent animate-spin animation-delay-150"></div>
                </div>
                Exporting...
              </div>
            ) : (
              <>
                <FaFileExcel className="mr-2" />
                Export Excel
              </>
            )}
          </button>

          {exportSuccess && (
            <div className="absolute top-4 right-4 bg-green-100 border border-green-400 text-green-700 px-4 py-2 rounded-md shadow-md animate-fade-in">
              Excel report exported successfully!
            </div>
          )}

          {permissions.includes("can set organisation objective") && (
            <button
              onClick={handleAddRevenue}
              className="flex items-center justify-center bg-gradient-to-r from-green-500 to-green-400 text-white px-4 py-2.5 rounded-lg hover:from-green-600 hover:to-green-500 transition-all duration-200 shadow-sm hover:shadow-md w-full sm:w-auto"
            >
              <FaPlus className="mr-2" />
              Set Target
            </button>
          )}

          {/* Improved Target Selector */}
          <TargetSelector
            targets={revenueTargets}
            selectedTarget={selectedTarget}
            setSelectedTarget={setSelectedTarget}
            onDeleteTarget={handleDeleteTarget}
            className="w-full sm:w-64"
          />
        </div>
      </div>

      <div className="w-full bg-white p-5 sm:p-6 shadow-md rounded-xl border border-gray-100 hover:shadow-lg transition-all duration-300">
        <div className="space-y-6">
          {/* Target Per Month Section - Using the new component */}
          <TargetPerMonthChart
            filteredRevenueData={filteredRevenueData}
            totalTarget={totalTarget}
            revenueName={revenueName}
            startDate={startDate}
            setStartDate={setStartDate}
            endDate={endDate}
            setEndDate={setEndDate}
            isLoading={isChartLoading}
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Target Comparison Section */}
            <div className="bg-gradient-to-br from-white to-gray-50 p-5 rounded-xl shadow-sm border border-gray-100">
              <div className="flex items-center mb-4">
                <div className="w-1 h-6 bg-gradient-to-b from-green-500 to-green-300 rounded-full mr-3"></div>
                <h3 className="text-xl font-bold text-gray-700">Target Comparison</h3>
              </div>

              <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <div className="flex flex-col sm:flex-row justify-between mb-4 space-y-3 sm:space-y-0 sm:space-x-4">
                  <div className="w-full sm:w-1/2">
                    <label className="block text-xs font-medium text-gray-500 mb-1">First Target</label>
                    <select
                      value={firstTarget}
                      onChange={handleFirstTargetChange}
                      className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                    >
                      <option value="">Choose Target</option>
                      {revenueTargets.map((target) => (
                        <option key={target._id} value={target._id}>
                          {target.revenueName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="w-full sm:w-1/2">
                    <label className="block text-xs font-medium text-gray-500 mb-1">Second Target</label>
                    <select
                      value={secondTarget}
                      onChange={handleSecondTargetChange}
                      className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                    >
                      <option value="">Choose Target</option>
                      {revenueTargets.map((target) => (
                        <option key={target._id} value={target._id} name={target.revenueName}>
                          {target.revenueName}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="bg-white rounded-lg mb-4">
                  {isChartLoading ? (
                    <div className="flex flex-col items-center justify-center h-[300px] bg-gray-50/50 rounded-lg border border-gray-100">
                      <div className="w-14 h-14 relative mb-3">
                        <div className="absolute top-0 left-0 w-full h-full rounded-full border-4 border-t-green-500 border-r-green-300 border-b-green-200 border-l-green-400 animate-spin"></div>
                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full border-4 border-t-transparent border-r-green-400 border-b-green-500 border-l-transparent animate-spin animation-delay-150"></div>
                      </div>
                      <h3 className="text-base font-medium text-gray-700 mb-1">Loading comparison data...</h3>
                    </div>
                  ) : firstTarget && secondTarget ? (
                    <div className="h-[300px]">
                      <Line data={comparisonData} options={comparisonOptions} />
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-[300px] bg-gray-50 rounded-lg">
                      <FaExchangeAlt className="h-12 w-12 text-gray-300 mb-3" />
                      <p className="text-gray-500 text-base font-medium">Select two targets to compare</p>
                      <p className="text-gray-400 text-sm mt-1">Choose from the dropdown menus above</p>
                    </div>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row justify-between space-y-3 sm:space-y-0 sm:space-x-4 bg-gray-50 p-3 rounded-lg border border-gray-100">
                  <div className="w-full sm:w-1/2">
                    <label className="block text-xs font-medium text-gray-500 mb-1">Start Date</label>
                    <input
                      type="date"
                      value={startComparisonDate1}
                      onChange={(e) => setStartComparisonDate1(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                    />
                  </div>

                  <div className="w-full sm:w-1/2">
                    <label className="block text-xs font-medium text-gray-500 mb-1">Days to Include</label>
                    <input
                      type="number"
                      value={toDays}
                      onChange={(e) => setToDays(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Branch Performance Section - Using the new component */}
            <BranchPerformance
              branchPerformanceData={branchPerformanceData}
              isLoading={branchLoading || isChartLoading}
              selectedTarget={selectedTarget}
              revenueName={revenueName}
            />
          </div>
        </div>
      </div>
      <RevenueTargetModal open={openAddRevenueModal} setOpen={setOpenAddRevenueModal} />
    </div>
  )
}

export default Overview
