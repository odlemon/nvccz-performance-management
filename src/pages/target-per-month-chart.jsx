"use client"

import { useState, useEffect } from "react"
import moment from "moment"
import { Line } from "react-chartjs-2"
import { FaCalendarAlt, FaInfoCircle } from "react-icons/fa"

const TargetPerMonthChart = ({
  filteredRevenueData,
  totalTarget,
  revenueName,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  isLoading,
}) => {
  const [chartKey, setChartKey] = useState(Date.now())

  // Force chart re-render when data changes
  useEffect(() => {
    setChartKey(Date.now())
  }, [filteredRevenueData, totalTarget])

  // Calculate some statistics for the chart
  const calculateStats = () => {
    if (!filteredRevenueData || filteredRevenueData.length === 0) return { total: 0, average: 0, max: 0, progress: 0 }

    const total = filteredRevenueData.reduce((sum, item) => sum + item.revenue, 0)
    const average = total / filteredRevenueData.length
    const max = Math.max(...filteredRevenueData.map((item) => item.revenue))
    const progress = totalTarget > 0 ? (total / totalTarget) * 100 : 0

    return { total, average, max, progress }
  }

  const stats = calculateStats()

  const revenueData = {
    labels: filteredRevenueData.map((item) => moment(item.date).format("MMM DD, YYYY")),
    datasets: [
      {
        label: "Revenue",
        data: filteredRevenueData.map((item) => item.revenue),
        borderColor: "rgba(16, 185, 129, 1)", // Green-500
        backgroundColor: "rgba(16, 185, 129, 0.1)",
        fill: true,
        tension: 0.3,
        borderWidth: 2.5,
        pointRadius: 4,
        pointBackgroundColor: "white",
        pointBorderColor: "rgba(16, 185, 129, 1)",
        pointBorderWidth: 2,
        pointHoverRadius: 6,
        pointHoverBackgroundColor: "white",
        pointHoverBorderColor: "rgba(16, 185, 129, 1)",
        pointHoverBorderWidth: 2,
      },
    ],
  }

  const revenueOptions = {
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
        titleFont: {
          weight: "bold",
          size: 14,
        },
        bodyFont: {
          size: 13,
        },
        callbacks: {
          title: (tooltipItems) => moment(tooltipItems[0].label).format("MMMM DD, YYYY"),
          label: (tooltipItem) => {
            const value = tooltipItem.raw
            return `Revenue: ${value.toLocaleString()}`
          },
          afterLabel: (tooltipItem) => {
            const value = tooltipItem.raw
            const percentage = totalTarget > 0 ? ((value / totalTarget) * 100).toFixed(1) : 0
            let performanceText = ""

            if (percentage >= 100) {
              performanceText = "✓ Target achieved"
            } else if (percentage >= 75) {
              performanceText = "↗ Good progress"
            } else if (percentage >= 50) {
              performanceText = "→ Average progress"
            } else {
              performanceText = "↘ Below target"
            }

            return [`${percentage}% of target (${totalTarget.toLocaleString()})`, performanceText]
          },
        },
        displayColors: false,
      },
      annotation: {
        annotations: {
          targetLine: {
            type: "line",
            yMin: totalTarget,
            yMax: totalTarget,
            borderColor: "rgba(79, 70, 229, 0.8)", // Indigo color
            borderWidth: 2,
            borderDash: [6, 4],
            label: {
              content: `Target: ${totalTarget.toLocaleString()}`,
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
          maxRotation: window.innerWidth <= 768 ? 45 : 45,
          minRotation: window.innerWidth <= 768 ? 45 : 0,
          autoSkip: true,
          maxTicksLimit: window.innerWidth <= 768 ? 6 : 12,
          callback: function (value, index, values) {
            const label = this.getLabelForValue(value)
            // Show more readable dates
            if (window.innerWidth <= 768) {
              // For mobile, show shorter format
              return moment(label).format("MMM D")
            }
            // For desktop, show more detail
            return moment(label).format("MMM DD")
          },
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
    elements: {
      line: {
        tension: 0.3, // Smoother curves
      },
    },
    layout: {
      padding: {
        left: 10,
        right: 20,
        top: 20,
        bottom: 10,
      },
    },
  }

  return (
    <div className="w-full bg-gradient-to-br from-white to-gray-50 p-5 rounded-xl shadow-sm border border-gray-100">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4">
        <div className="flex items-center">
          <div className="w-1 h-6 bg-gradient-to-b from-green-500 to-green-300 rounded-full mr-3"></div>
          <h3 className="text-xl font-bold text-gray-700">Target Per Month - {revenueName}</h3>
        </div>

        {/* Stats Cards */}
        <div className="flex flex-wrap gap-3 mt-3 sm:mt-0">
          <div className="bg-green-50 px-3 py-1.5 rounded-full border border-green-100 flex items-center">
            <span className="text-xs font-medium text-green-700">Progress: {stats.progress.toFixed(1)}%</span>
          </div>
          <div className="bg-blue-50 px-3 py-1.5 rounded-full border border-blue-100 flex items-center">
            <span className="text-xs font-medium text-blue-700">Total: {stats.total.toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        {/* Chart Container */}
        <div className="mb-6 relative">
          <div className="bg-white rounded-lg">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center h-[350px] bg-gray-50/50 rounded-lg border border-gray-100">
                <div className="w-14 h-14 relative mb-3">
                  <div className="absolute top-0 left-0 w-full h-full rounded-full border-4 border-t-green-500 border-r-green-300 border-b-green-200 border-l-green-400 animate-spin"></div>
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full border-4 border-t-transparent border-r-green-400 border-b-green-500 border-l-transparent animate-spin animation-delay-150"></div>
                </div>
                <h3 className="text-base font-medium text-gray-700 mb-1">Loading chart data...</h3>
              </div>
            ) : filteredRevenueData.length > 0 ? (
              <div className="h-[350px]">
                <Line key={chartKey} data={revenueData} options={revenueOptions} />
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-[350px] bg-gray-50 rounded-lg">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-16 w-16 text-gray-300 mb-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1}
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
                <p className="text-gray-500 text-lg font-medium">No revenue data available</p>
                <p className="text-gray-400 text-sm mt-1">Try selecting a different date range or target</p>
              </div>
            )}
          </div>
        </div>

        {/* Date Range Controls */}
        <div className="flex flex-col sm:flex-row justify-between space-y-3 sm:space-y-0 sm:space-x-4 bg-gray-50 p-3 rounded-lg border border-gray-100">
          <div className="flex items-center">
            <FaCalendarAlt className="text-gray-500 mr-2" />
            <span className="text-sm font-medium text-gray-700 mr-3">Date Range:</span>
          </div>
          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3 flex-1">
            <div className="w-full sm:w-auto flex-1">
              <label className="block text-xs font-medium text-gray-500 mb-1">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
              />
            </div>
            <div className="w-full sm:w-auto flex-1">
              <label className="block text-xs font-medium text-gray-500 mb-1">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
              />
            </div>
          </div>
        </div>

        {/* Chart Explanation */}
        {filteredRevenueData.length > 0 && (
          <div className="mt-4 bg-green-50 p-3 rounded-lg border border-green-100">
            <div className="flex items-center mb-1.5">
              <FaInfoCircle className="text-green-600 mr-2" size={14} />
              <p className="text-xs font-medium text-green-800">How to read this chart</p>
            </div>
            <ul className="text-xs text-green-700 space-y-1 list-disc pl-4">
              <li>The green line shows revenue over time for the selected target</li>
              <li>The blue dashed line indicates your target value</li>
              <li>Hover over any point to see detailed information</li>
              <li>Use the date range controls to focus on specific periods</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}

export default TargetPerMonthChart
