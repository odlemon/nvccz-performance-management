"use client"

import { useState, useEffect, useMemo } from "react"
import { usePermissions } from "../../utils/PermissionsContext"
import { useGetIndividualDepartmentGraphQuery } from "../../redux/slices/api/taskApiSlice"
import { Bar } from "react-chartjs-2"
import ChartDataLabels from "chartjs-plugin-datalabels"
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from "chart.js"
import annotationPlugin from "chartjs-plugin-annotation"

// Register ChartJS components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, annotationPlugin, ChartDataLabels)

export const DepartmentPerformance = ({ onDepartmentChange = null, selectedBranch, selectedKpi }) => {
  const { permissions } = usePermissions()
  const { data: individualDepartmentData, isLoading, error } = useGetIndividualDepartmentGraphQuery()
  const [selectedDepartment, setSelectedDepartment] = useState("")
  const [chartType, setChartType] = useState("bar") // 'bar' or 'horizontalBar'
  const [isChartLoading, setIsChartLoading] = useState(false)
  const [hasPercentageKpis, setHasPercentageKpis] = useState(false)
  const [hasMetricKpis, setHasMetricKpis] = useState(false)
  const [showLegend, setShowLegend] = useState(true) // State to control legend visibility

  console.log("=== DATA ===")
  console.log("data:", individualDepartmentData)
  console.log("selectedKpi:", selectedKpi)

  // Helper function to get unit symbol and position for a KPI
  const getKpiUnitInfo = (kpi) => {
    // Default unit info based on KPI type
    let unitSymbol = ""
    let unitPosition = "suffix" // Default position

    // For percentage KPIs, use % as the unit symbol
    if (kpi.type === "Percentage") {
      unitSymbol = "%"
      unitPosition = "suffix"
    } else if (kpi.unitSymbol) {
      // If KPI has explicit unit symbol, use it
      unitSymbol = kpi.unitSymbol
      unitPosition = kpi.unitPosition || "suffix"
    } else if (
      kpi.name.includes("$") ||
      kpi.name.toLowerCase().includes("cost") ||
      kpi.name.toLowerCase().includes("revenue") ||
      kpi.name.toLowerCase().includes("income")
    ) {
      // Infer currency unit from KPI name
      unitSymbol = "$"
      unitPosition = "prefix"
    }

    return { unitSymbol, unitPosition }
  }

  // Format value with unit symbol
  const formatValueWithUnit = (value, kpi) => {
    if (value === 0 || value === null || value === undefined) return "0"

    // Format large numbers
    let formattedValue = value
    if (value >= 1000000) {
      formattedValue = (value / 1000000).toFixed(1) + "M"
    } else if (value >= 1000) {
      formattedValue = (value / 1000).toFixed(1) + "k"
    } else {
      formattedValue = value.toString()
    }

    // Add unit symbol if available
    const { unitSymbol, unitPosition } = getKpiUnitInfo(kpi)

    if (unitSymbol) {
      if (unitPosition === "prefix") {
        return `${unitSymbol}${formattedValue}`
      } else {
        return `${formattedValue}${unitSymbol}`
      }
    }

    return formattedValue
  }

  const handleDepartmentChange = (e) => {
    const newDepartment = e.target.value
    setSelectedDepartment(newDepartment)
    setIsChartLoading(true) // Show loading state when changing department

    onDepartmentChange?.(newDepartment)

    // Simulate loading for better UX
    setTimeout(() => {
      setIsChartLoading(false)
    }, 600)
  }

  const handleChartTypeChange = (type) => {
    setIsChartLoading(true)
    setChartType(type)
    setTimeout(() => {
      setIsChartLoading(false)
    }, 400)
  }

  const toggleLegend = () => {
    setShowLegend(!showLegend)
  }

  const deps = individualDepartmentData?.departments

  const filteredDepartments = useMemo(() => {
    return deps?.filter((department) => department?.branch === selectedBranch) || []
  }, [deps, selectedBranch])

  // Find the selected department data
  const selectedDepartmentData = individualDepartmentData?.departments.find(
    (dept) => dept.department === selectedDepartment,
  )

  // Filter KPIs based on the selected KPI
  let processedKpis = []
  if (selectedDepartmentData && selectedDepartmentData.kpis) {
    if (selectedKpi) {
      // If a KPI is selected, only include that specific KPI
      processedKpis = selectedDepartmentData.kpis.filter((kpi) => kpi.id === selectedKpi)
    } else {
      // If no KPI is selected, include all KPIs
      processedKpis = selectedDepartmentData.kpis
    }
  }

  // Prepare datasets based on filtered KPIs
  const percentValues = []
  const percentValuesAchievedOnce = []
  const percentValuesAchievedTwice = []
  const monetaryValues = []
  const monetaryValuesAchieved = []
  const kpiLabels = []

  // Track KPI types for dynamic legend
  useEffect(() => {
    if (processedKpis?.length > 0) {
      const hasPercentage = processedKpis.some((kpi) => kpi.type === "Percentage")
      const hasMetric = processedKpis.some((kpi) => kpi.type === "Metric")

      setHasPercentageKpis(hasPercentage)
      setHasMetricKpis(hasMetric)
    } else {
      setHasPercentageKpis(false)
      setHasMetricKpis(false)
    }
  }, [processedKpis?.length])

  processedKpis.forEach((kpi) => {
    // Add KPI name to labels
    kpiLabels.push({
      name: kpi.name,
      type: kpi.type,
      unitInfo: getKpiUnitInfo(kpi),
    })

    if (kpi.type === "Percentage") {
      percentValues.push(kpi.percentValue)
      percentValuesAchievedOnce.push(kpi.percentValueAchieved)
      percentValuesAchievedTwice.push(kpi.percentValueAchieved)
      monetaryValues.push(0)
      monetaryValuesAchieved.push(0)
    } else if (kpi.type === "Metric") {
      percentValues.push(0)
      percentValuesAchievedOnce.push(0)
      percentValuesAchievedTwice.push(0)
      monetaryValues.push(kpi.monetaryValue)
      monetaryValuesAchieved.push(kpi.monetaryValueAchieved)
    }
  })

  const datasets = []

  // Only add percentage datasets if we have percentage KPIs
  if (hasPercentageKpis) {
    datasets.push(
      {
        label: "Target %",
        data: percentValues,
        backgroundColor: "rgba(33, 150, 243, 0.7)",
        borderColor: "rgba(33, 150, 243, 1)",
        borderWidth: 1,
        borderRadius: 6,
        hoverBackgroundColor: "rgba(33, 150, 243, 0.9)",
      },
      {
        label: "Achieved %",
        data: percentValuesAchievedOnce,
        backgroundColor: "rgba(76, 175, 80, 0.7)",
        borderColor: "rgba(76, 175, 80, 1)",
        borderWidth: 1,
        borderRadius: 6,
        hoverBackgroundColor: "rgba(76, 175, 80, 0.9)",
      },
    )
  }

  // Only add monetary datasets if we have metric KPIs
  if (hasMetricKpis) {
    datasets.push(
      {
        label: "Target Value",
        data: monetaryValues,
        backgroundColor: "rgba(255, 193, 7, 0.7)",
        borderColor: "rgba(255, 193, 7, 1)",
        borderWidth: 1,
        borderRadius: 6,
        hoverBackgroundColor: "rgba(255, 193, 7, 0.9)",
      },
      {
        label: "Achieved Value",
        data: monetaryValuesAchieved,
        backgroundColor: "rgba(255, 87, 34, 0.7)",
        borderColor: "rgba(255, 87, 34, 1)",
        borderWidth: 1,
        borderRadius: 6,
        hoverBackgroundColor: "rgba(255, 87, 34, 0.9)",
      },
    )
  }

  const isMobile = window.innerWidth <= 640
  const titleFontSize = isMobile ? 16 : 18
  const labelFontSize = isMobile ? 10 : 12
  const tickFontSize = isMobile ? 10 : 11

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: chartType === "horizontalBar" ? "y" : "x",
    plugins: {
      legend: {
        display: false, // Hide default legend, we'll create our own
      },
      title: {
        display: false, // Remove title to reduce clutter
      },
      datalabels: {
        display: (context) => {
          // Only show data labels for non-zero values to reduce clutter
          return context.dataset.data[context.dataIndex] > 0
        },
        anchor: chartType === "horizontalBar" ? "end" : "end",
        align: chartType === "horizontalBar" ? "end" : "top",
        color: (context) => context.dataset.borderColor,
        formatter: (value, context) => {
          if (value === 0) return ""

          // Get the KPI for this data point
          const kpiIndex = context.dataIndex
          const kpi = processedKpis[kpiIndex]

          if (!kpi) return value

          // Format with unit symbol
          return formatValueWithUnit(value, kpi)
        },
        font: {
          weight: "bold",
          size: 10,
        },
        padding: 4,
      },
      tooltip: {
        enabled: true,
        backgroundColor: "rgba(255, 255, 255, 0.95)",
        titleColor: "#111827",
        bodyColor: "#374151",
        borderColor: "#e5e7eb",
        borderWidth: 1,
        padding: 10,
        cornerRadius: 6,
        titleFont: {
          weight: "bold",
          size: 13,
        },
        bodyFont: {
          size: 12,
        },
        callbacks: {
          title: (tooltipItems) => {
            const index = tooltipItems[0].dataIndex
            const kpiInfo = kpiLabels[index]
            return `${kpiInfo.name} (${kpiInfo.type})`
          },
          label: (context) => {
            let label = context.dataset.label || ""
            if (label) {
              label += ": "
            }

            const value = context.raw
            const kpiIndex = context.dataIndex
            const kpi = processedKpis[kpiIndex]

            if (kpi) {
              // Format with unit symbol
              label += formatValueWithUnit(value, kpi)
            } else {
              label += value
            }

            // Add KPI type indicator
            const kpiType = kpiLabels[context.dataIndex]?.type
            if (kpiType === "Percentage" && label.includes("Target")) {
              label += " (Goal)"
            } else if (kpiType === "Percentage" && label.includes("Achieved")) {
              label += " (Current)"
            } else if (kpiType === "Metric" && label.includes("Target")) {
              label += " (Goal)"
            } else if (kpiType === "Metric" && label.includes("Achieved")) {
              label += " (Current)"
            }

            // Calculate percentage of target achieved for Achieved values
            if (label.includes("Achieved") || label.includes("Current")) {
              const datasetIndex = context.datasetIndex
              const dataIndex = context.dataIndex
              let targetValue = 0

              // Find the corresponding target dataset
              if (kpiType === "Percentage") {
                // Find target percentage dataset
                const targetDataset = context.chart.data.datasets.find((d) => d.label === "Target %")
                if (targetDataset) {
                  targetValue = targetDataset.data[dataIndex]
                }
              } else {
                // Find target metric dataset
                const targetDataset = context.chart.data.datasets.find((d) => d.label === "Target Value")
                if (targetDataset) {
                  targetValue = targetDataset.data[dataIndex]
                }
              }

              if (targetValue > 0) {
                const percentage = ((value / targetValue) * 100).toFixed(1)
                label += `\nProgress: ${percentage}% of target`

                // Add performance indicator
                if (percentage >= 100) {
                  label += " ✓ Target achieved"
                } else if (percentage >= 75) {
                  label += " ↗ Good progress"
                } else if (percentage >= 50) {
                  label += " → Average progress"
                } else {
                  label += " ↘ Below target"
                }
              }
            }

            return label
          },
        },
      },
    },
    scales: {
      x: {
        ticks: {
          maxRotation: chartType === "horizontalBar" ? 0 : 0, // Change from 45 to 0 to make labels horizontal
          minRotation: chartType === "horizontalBar" ? 0 : 0, // Change from 45 to 0 to make labels horizontal
          font: {
            size: tickFontSize + 5, // Further increase font size
            weight: "bold", // Make labels bold
            family: "'Inter', sans-serif",
          },
        },
        grid: {
          display: true,
          drawOnChartArea: true,
          color: "rgba(0, 0, 0, 0.05)",
        },
      },
      y: {
        beginAtZero: true,
        ticks: {
          font: {
            size: tickFontSize,
            family: "'Inter', sans-serif",
          },
          padding: 5,
          callback: (value, index, values) => {
            // For vertical chart, format y-axis values with unit symbols if appropriate
            if (chartType === "bar" && selectedKpi) {
              // If a specific KPI is selected, find it
              const selectedKpiObj = processedKpis.find((kpi) => kpi.id === selectedKpi)
              if (selectedKpiObj) {
                // Format with unit symbol
                if (value >= 1000000) {
                  const formattedValue = (value / 1000000).toFixed(1) + "M"
                  const { unitSymbol, unitPosition } = getKpiUnitInfo(selectedKpiObj)
                  if (unitSymbol && unitPosition === "prefix") {
                    return `${unitSymbol}${formattedValue}`
                  } else if (unitSymbol && unitPosition === "suffix") {
                    return `${formattedValue}${unitSymbol}`
                  }
                  return formattedValue
                } else if (value >= 1000) {
                  const formattedValue = (value / 1000).toFixed(1) + "k"
                  const { unitSymbol, unitPosition } = getKpiUnitInfo(selectedKpiObj)
                  if (unitSymbol && unitPosition === "prefix") {
                    return `${unitSymbol}${formattedValue}`
                  } else if (unitSymbol && unitPosition === "suffix") {
                    return `${formattedValue}${unitSymbol}`
                  }
                  return formattedValue
                }
              }
            }

            // Default formatting
            if (value >= 1000000) {
              return (value / 1000000).toFixed(1) + "M"
            } else if (value >= 1000) {
              return (value / 1000).toFixed(1) + "k"
            }
            return value
          },
        },
        grid: {
          display: true,
          drawOnChartArea: true,
          color: "rgba(0, 0, 0, 0.05)",
        },
      },
    },
    animation: {
      duration: 200,
      easing: "easeOutCubic",
    },
    layout: {
      padding: {
        left: 5,
        right: 15,
        top: 15,
        bottom: chartType === "bar" ? 40 : 5, // Further increase bottom padding for vertical chart
      },
    },
    barPercentage: 0.8,
    categoryPercentage: 0.8,
  }

  if (isLoading) {
    return (
      <div
        id="dep-performance"
        className="w-full bg-gradient-to-br from-white to-gray-50 p-6 rounded-xl shadow-sm border border-gray-100 overflow-hidden"
      >
        <div className="flex flex-col items-center justify-center h-[350px]">
          <div className="w-14 h-14 relative mb-4">
            <div className="absolute top-0 left-0 w-full h-full rounded-full border-4 border-t-green-500 border-r-green-300 border-b-green-200 border-l-green-400 animate-spin"></div>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full border-4 border-t-transparent border-r-green-400 border-b-green-500 border-l-transparent animate-spin animation-delay-150"></div>
          </div>
          <h3 className="text-base font-medium text-gray-700 mb-2">Loading department data...</h3>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div
        id="dep-performance"
        className="w-full bg-gradient-to-br from-white to-gray-50 p-6 rounded-xl shadow-sm border border-gray-100 overflow-hidden"
      >
        <div className="flex flex-col items-center justify-center h-[250px] bg-red-50 rounded-lg border border-red-100">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-12 w-12 text-red-400 mb-3"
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
          <h3 className="text-base font-medium text-gray-700 mb-1">Unable to load department data</h3>
          <p className="text-sm text-gray-500 text-center max-w-md px-6">Please try refreshing the page</p>
        </div>
      </div>
    )
  }

  // Get selected KPI object for displaying unit info
  const selectedKpiObj =
    selectedKpi && processedKpis.length > 0 ? processedKpis.find((kpi) => kpi.id === selectedKpi) : null

  return (
    <div
      id="dep-performance"
      className="w-full bg-gradient-to-br from-white to-gray-50 p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 relative overflow-hidden"
    >
      {/* Decorative accent */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-400 to-green-500"></div>
      <div className="absolute top-0 right-0 w-64 h-64 bg-green-50 rounded-full -mr-32 -mt-32 opacity-20"></div>

      <div className="relative">
        <div className="flex items-center mb-3">
          <div className="w-1 h-6 bg-gradient-to-b from-green-500 to-green-300 rounded-full mr-3"></div>
          <h4 className="text-xl text-gray-700 font-bold">Department Performance</h4>
        </div>

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-5 gap-3">
          <div>
            <p className="text-sm text-gray-500">
              {selectedDepartment
                ? `Showing KPI metrics for ${selectedDepartment}`
                : "Select a department to view KPI metrics"}
            </p>

            {/* Display unit information if a specific KPI is selected */}
            {selectedKpiObj && (
              <div className="mt-1">
                <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full">
                  {selectedKpiObj.name}
                  {getKpiUnitInfo(selectedKpiObj).unitSymbol && (
                    <span className="ml-1 font-medium">Unit: {getKpiUnitInfo(selectedKpiObj).unitSymbol}</span>
                  )}
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            {/* Department selector */}
            <div className="relative">
              <select
                className={`
                  appearance-none bg-gray-50 border border-gray-200 text-gray-700 
                  py-2 px-4 pr-8 rounded-lg focus:outline-none focus:ring-2 
                  focus:ring-green-500 focus:border-transparent transition-all duration-200
                  w-full min-w-[180px] shadow-sm
                `}
                value={selectedDepartment}
                onChange={handleDepartmentChange}
                disabled={filteredDepartments.length === 0}
              >
                <option value="">Select Department</option>
                {filteredDepartments?.map((department) => (
                  <option key={department.department} value={department.department}>
                    {department.department}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                  <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                </svg>
              </div>
            </div>

            {/* Chart type toggle - only show if we have data */}
            {selectedDepartmentData && processedKpis.length > 0 && (
              <div className="flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-lg border border-gray-100 shadow-sm">
                <div className="flex rounded-md overflow-hidden border border-gray-200">
                  <button
                    onClick={() => handleChartTypeChange("bar")}
                    className={`px-3 py-1 text-xs font-medium ${
                      chartType === "bar" ? "bg-green-500 text-white" : "bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    Vertical
                  </button>
                  <button
                    onClick={() => handleChartTypeChange("horizontalBar")}
                    className={`px-3 py-1 text-xs font-medium ${
                      chartType === "horizontalBar"
                        ? "bg-green-500 text-white"
                        : "bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    Horizontal
                  </button>
                </div>
              </div>
            )}

            {/* Legend toggle - only show if we have data */}
            {selectedDepartmentData && processedKpis.length > 0 && (
              <div className="flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-lg border border-gray-100 shadow-sm">
                <label className="text-sm text-gray-600 whitespace-nowrap">Show KPI legend:</label>
                <div className="relative inline-block w-10 mr-2 align-middle select-none">
                  <input
                    type="checkbox"
                    id="toggle-kpi-legend-dept"
                    checked={showLegend}
                    onChange={toggleLegend}
                    className="sr-only"
                  />
                  <label
                    htmlFor="toggle-kpi-legend-dept"
                    className={`block overflow-hidden h-5 rounded-full cursor-pointer ${showLegend ? "bg-green-500" : "bg-gray-300"}`}
                  >
                    <span
                      className={`block h-5 w-5 rounded-full bg-white shadow transform transition-transform ${showLegend ? "translate-x-5" : "translate-x-0"}`}
                    ></span>
                  </label>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* KPI Legend - moved to top and made toggleable */}
        {selectedDepartmentData && processedKpis.length > 0 && showLegend && (
          <div className="mb-4 p-3 bg-white rounded-lg border border-gray-100 shadow-sm">
            <h5 className="text-sm font-medium text-gray-700 mb-2">KPI Legend</h5>
            <div className="flex flex-wrap gap-3">
              {/* Only show percentage legend items if we have percentage KPIs */}
              {hasPercentageKpis && (
                <>
                  <div className="flex items-center">
                    <div className="w-3 h-3 rounded-sm bg-blue-500 mr-1.5"></div>
                    <span className="text-xs text-gray-600">Target %</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-3 h-3 rounded-sm bg-green-500 mr-1.5"></div>
                    <span className="text-xs text-gray-600">Achieved %</span>
                  </div>
                </>
              )}

              {/* Only show monetary legend items if we have metric KPIs */}
              {hasMetricKpis && (
                <>
                  <div className="flex items-center">
                    <div className="w-3 h-3 rounded-sm bg-amber-500 mr-1.5"></div>
                    <span className="text-xs text-gray-600">Target Value</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-3 h-3 rounded-sm bg-orange-500 mr-1.5"></div>
                    <span className="text-xs text-gray-600">Achieved Value</span>
                  </div>
                </>
              )}

              {/* Display unit symbols in legend if any KPI has a unit */}
              {processedKpis.some((kpi) => getKpiUnitInfo(kpi).unitSymbol) && (
                <div className="w-full mt-2 pt-2 border-t border-gray-100">
                  <span className="text-xs font-medium text-gray-600">Units:</span>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {processedKpis.map((kpi, index) => {
                      const { unitSymbol } = getKpiUnitInfo(kpi)
                      if (!unitSymbol) return null
                      return (
                        <div key={index} className="text-xs bg-gray-100 px-2 py-0.5 rounded-full text-gray-700">
                          {kpi.name}: {unitSymbol}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Chart Container */}
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-4 mb-4">
          {isChartLoading ? (
            <div className="flex flex-col items-center justify-center h-[350px] bg-gray-50/50 rounded-lg border border-gray-100">
              <div className="w-14 h-14 relative mb-3">
                <div className="absolute top-0 left-0 w-full h-full rounded-full border-4 border-t-green-500 border-r-green-300 border-b-green-200 border-l-green-400 animate-spin"></div>
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full border-4 border-t-transparent border-r-green-400 border-b-green-500 border-l-transparent animate-spin animation-delay-150"></div>
              </div>
              <h3 className="text-base font-medium text-gray-700 mb-1">Updating chart...</h3>
            </div>
          ) : selectedDepartmentData ? (
            processedKpis.length > 0 ? (
              <div className="h-[350px]">
                <Bar
                  data={{
                    labels: processedKpis.map((kpi) => kpi.name),
                    datasets,
                  }}
                  options={options}
                  plugins={[ChartDataLabels]}
                  key={`chart-${chartType}-${selectedDepartment}-${selectedKpi || "all"}-${showLegend}`} // Force re-render when type changes
                />
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-[250px] bg-gray-50 rounded-lg">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-12 w-12 text-gray-300 mb-3"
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
                <p className="text-gray-500 text-base font-medium">No KPI data available</p>
                <p className="text-gray-400 text-sm mt-1">
                  {selectedKpi
                    ? "No data for the selected KPI in this department"
                    : "This department doesn't have any KPI data"}
                </p>
              </div>
            )
          ) : (
            <div className="flex flex-col items-center justify-center h-[250px] bg-gray-50 rounded-lg">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-12 w-12 text-gray-300 mb-3"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <p className="text-gray-500 text-base font-medium">Select a department</p>
              <p className="text-gray-400 text-sm mt-1">Choose a department to see its KPI metrics</p>
            </div>
          )}
        </div>

        {/* Chart explanation - only show if we have data */}
        {selectedDepartmentData && processedKpis.length > 0 && (
          <div className="bg-green-50 p-3 rounded-lg border border-green-100">
            <p className="text-xs font-medium text-green-800 mb-1.5">How to read this chart</p>
            <ul className="text-xs text-green-700 space-y-1 list-disc pl-4">
              <li>Each bar represents a KPI for the selected department</li>
              <li>Hover over any bar to see detailed information and progress</li>
              {hasPercentageKpis && <li>Blue bars show target percentages, green bars show achieved percentages</li>}
              {hasMetricKpis && <li>Yellow bars show target values, orange bars show achieved values</li>}
              <li>Toggle between vertical and horizontal views for better readability</li>
              {processedKpis.some((kpi) => getKpiUnitInfo(kpi).unitSymbol) && (
                <li>Values include unit symbols where applicable (%, $, etc.)</li>
              )}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}
