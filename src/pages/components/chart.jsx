"use client"

import { useState, useEffect, useRef, useMemo } from "react"
import { usePermissions } from "../../utils/PermissionsContext"
import { Bar } from "react-chartjs-2"
import ChartDataLabels from "chartjs-plugin-datalabels"
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from "chart.js"
import annotationPlugin from "chartjs-plugin-annotation"

// Register ChartJS components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, annotationPlugin, ChartDataLabels)

export const Chart = ({ data, branchData, selectedBranch, selectedKpi, ...props }) => {
  const { permissions } = usePermissions()
  const chartRef = useRef(null)
  const [chartOptions, setChartOptions] = useState({})
  const [currentPage, setCurrentPage] = useState(0)
  const [barsPerPage, setBarsPerPage] = useState(6)
  const [chartType, setChartType] = useState("horizontal") // 'horizontal' or 'vertical'
  const [isLoading, setIsLoading] = useState(true)
  const [showKpiLegend, setShowKpiLegend] = useState(true)
  const [filteredData, setFilteredData] = useState(null)
  const [selectedKpiName, setSelectedKpiName] = useState(null)
  const [selectedBranchName, setSelectedBranchName] = useState("All Branches")
  const [canViewDashboard, setCanViewDashboard] = useState(false)
  const [selectedDepartment, setSelectedDepartment] = useState(null)

  useEffect(() => {
    setCanViewDashboard(permissions.includes("can view dashboard"))
  }, [permissions])

  useEffect(() => {
    setSelectedBranchName(branchData.find((branch) => branch._id === selectedBranch)?.name || "All Branches")
  }, [branchData, selectedBranch])

  // Get selected KPI name if available
  useEffect(() => {
    if (data && selectedKpi) {
      const kpiName = data?.kpiNames?.find((_, index) => data?.kpiIds?.[index] === selectedKpi) || "Selected KPI"
      setSelectedKpiName(kpiName)
    } else {
      setSelectedKpiName(null)
    }
  }, [data, selectedKpi])

  // Update barsPerPage based on screen width and chart type
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setBarsPerPage(chartType === "horizontal" ? 3 : 4)
      } else if (window.innerWidth < 1024) {
        setBarsPerPage(chartType === "horizontal" ? 4 : 5)
      } else {
        setBarsPerPage(chartType === "horizontal" ? 5 : 6)
      }
    }

    handleResize() // Set initial value
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [chartType])

  // Filter data based on selected KPI
  useEffect(() => {
    if (!data || !data.labels) {
      setFilteredData(null)
      setIsLoading(false)
      return
    }

    // Only set loading to true if we're not already loading
    if (!isLoading) {
      setIsLoading(true)
    }

    // Process data immediately without setTimeout
    // If no KPI is selected, use all data
    if (!selectedKpi) {
      setFilteredData(data)
      setIsLoading(false)
      return
    }

    // Filter data for the selected KPI
    const filteredLabels = []
    const filteredDataValues = []
    const filteredTargetValues = []
    const filteredKpiNames = []
    const filteredFullLabels = []

    // Find indices where the KPI matches the selected KPI
    data.labels.forEach((label, index) => {
      const kpiName = data.kpiNames ? data.kpiNames[index] : null
      const kpiId = data.kpiIds ? data.kpiIds[index] : null

      // Check if this data point belongs to the selected KPI
      if (kpiId === selectedKpi || kpiName === selectedKpi) {
        filteredLabels.push(label)
        filteredDataValues.push(data.datasets[0].data[index])
        filteredTargetValues.push(data.targetValues[index])
        if (data.kpiNames) filteredKpiNames.push(data.kpiNames[index])
        if (data.fullLabels) filteredFullLabels.push(data.fullLabels[index])
      }
    })

    // Create filtered dataset
    const filteredDataset = {
      ...data,
      labels: filteredLabels,
      datasets: [
        {
          ...data.datasets[0],
          data: filteredDataValues,
        },
      ],
      targetValues: filteredTargetValues,
      kpiNames: filteredKpiNames,
      fullLabels: filteredFullLabels,
    }

    setFilteredData(filteredDataset)
    setIsLoading(false)
    // Reset to first page when KPI changes
    setCurrentPage(0)
  }, [data, selectedKpi])

  // Handle chart type change
  const handleChartTypeChange = (type) => {
    if (type !== chartType) {
      // Force a re-render when changing chart type
      setIsLoading(true)
      setChartType(type)

      // Use a timeout to show the loading animation
      const timer = setTimeout(() => {
        setIsLoading(false)
        if (chartRef.current) {
          chartRef.current.update()
        }
      }, 600)

      return () => clearTimeout(timer)
    }
  }

  // Pagination logic
  const totalPages = Math.ceil((filteredData?.labels?.length || 0) / barsPerPage) || 0

  // Process and organize data for better visualization
  const processedData = useMemo(() => {
    if (!filteredData || !filteredData.labels) {
      return null
    }

    // Group data by department for better organization
    const departmentGroups = {}
    filteredData.labels.forEach((label, index) => {
      const parts = label.split(" ")
      const department = parts[0] || "Other"

      if (!departmentGroups[department]) {
        departmentGroups[department] = []
      }

      departmentGroups[department].push({
        index,
        label,
        value: filteredData.datasets[0].data[index],
        target: filteredData.targetValues[index],
        kpiName: filteredData.kpiNames ? filteredData.kpiNames[index] : "",
        fullLabel: filteredData.fullLabels ? filteredData.fullLabels[index] : label,
      })
    })

    // Get unique departments for the legend
    const departments = Object.keys(departmentGroups)

    // Filter data based on selected department or show all if none selected
    let dataToShow = []
    if (selectedDepartment && departmentGroups[selectedDepartment]) {
      dataToShow = departmentGroups[selectedDepartment]
    } else {
      // If no department is selected, use pagination to show a subset of all data
      const startIdx = currentPage * barsPerPage
      const endIdx = Math.min((currentPage + 1) * barsPerPage, filteredData.labels.length)

      for (let i = startIdx; i < endIdx; i++) {
        if (i < filteredData.labels.length) {
          const label = filteredData.labels[i]
          const parts = label.split(" ")
          const department = parts[0] || "Other"

          dataToShow.push({
            index: i,
            label,
            value: filteredData.datasets[0].data[i],
            target: filteredData.targetValues[i],
            kpiName: filteredData.kpiNames ? filteredData.kpiNames[i] : "",
            fullLabel: filteredData.fullLabels ? filteredData.fullLabels[i] : label,
          })
        }
      }
    }

    // Prepare data for chart based on filtered/paginated data
    const paginatedLabels = dataToShow.map((item) => item.label)
    const paginatedData = dataToShow.map((item) => item.value)
    const paginatedTargets = dataToShow.map((item) => item.target)
    const paginatedKpiNames = dataToShow.map((item) => item.kpiName)
    const paginatedFullLabels = dataToShow.map((item) => item.fullLabel)

    // Get unique KPI names for the legend
    const allKpiNames = filteredData.kpiNames || []
    const uniqueKpiNames = [...new Set(allKpiNames.filter((name) => name))]

    // Generate colors for KPIs
    const kpiColors = {}
    const baseColors = [
      "rgba(16, 185, 129, 0.7)", // Green
      "rgba(59, 130, 246, 0.7)", // Blue
      "rgba(139, 92, 246, 0.7)", // Purple
      "rgba(249, 115, 22, 0.7)", // Orange
      "rgba(236, 72, 153, 0.7)", // Pink
      "rgba(245, 158, 11, 0.7)", // Amber
      "rgba(6, 182, 212, 0.7)", // Cyan
    ]

    uniqueKpiNames.forEach((kpi, index) => {
      kpiColors[kpi] = baseColors[index % baseColors.length]
    })

    // Generate colors for departments
    const departmentColors = {}
    departments.forEach((department, index) => {
      departmentColors[department] = baseColors[index % baseColors.length]
    })

    // Create dataset with colors based on department
    const coloredData = paginatedData.map((value, idx) => {
      const label = paginatedLabels[idx]
      const parts = label.split(" ")
      const department = parts[0] || "Other"

      // Use department color as primary, fall back to KPI color if needed
      const backgroundColor = departmentColors[department] || "rgba(16, 185, 129, 0.7)"
      const borderColor = backgroundColor.replace("0.7", "1")

      return {
        value,
        backgroundColor,
        borderColor,
        hoverBackgroundColor: backgroundColor.replace("0.7", "0.9"),
        hoverBorderColor: borderColor,
        hoverBorderWidth: 2,
      }
    })

    const simplifiedLabels = paginatedLabels

    return {
      labels: simplifiedLabels,
      datasets: [
        {
          ...filteredData.datasets[0],
          data: paginatedData,
          backgroundColor: coloredData.map((d) => d.backgroundColor),
          borderColor: coloredData.map((d) => d.borderColor),
          hoverBackgroundColor: coloredData.map((d) => d.hoverBackgroundColor),
          hoverBorderColor: coloredData.map((d) => d.hoverBorderColor),
          hoverBorderWidth: 2,
          borderWidth: 1,
          borderRadius: 4,
        },
      ],
      targetValues: paginatedTargets,
      maxY: filteredData.maxY,
      kpiNames: paginatedKpiNames,
      fullLabels: paginatedFullLabels,
      uniqueKpiNames,
      kpiColors,
      departmentGroups,
      departments,
      departmentColors,
    }
  }, [filteredData, currentPage, barsPerPage, chartType, selectedDepartment])

  // Handle next page
  const handleNextPage = () => {
    if (currentPage < totalPages - 1) {
      setCurrentPage(currentPage + 1)
    }
  }

  // Handle previous page
  const handlePrevPage = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1)
    }
  }

  // Let's also ensure the chart options are properly set before rendering
  // Modify the chart options useEffect:

  // Chart options
  useEffect(() => {
    if (!filteredData || !processedData) {
      return
    }

    const maxY = filteredData.maxY
    const annotations = {}

    if (processedData && processedData.labels) {
      processedData.labels.forEach((label, index) => {
        const targetValue = processedData.targetValues[index]
        if (targetValue > 0) {
          const isHorizontal = chartType === "horizontal"

          annotations[`target-${index}`] = {
            type: "line",
            // For horizontal chart, target line is vertical; for vertical chart, target line is horizontal
            [isHorizontal ? "yMin" : "xMin"]: isHorizontal ? index - 0.4 : index - 0.4,
            [isHorizontal ? "yMax" : "xMax"]: isHorizontal ? index + 0.4 : index + 0.4,
            [isHorizontal ? "xMin" : "yMin"]: targetValue,
            [isHorizontal ? "xMax" : "yMax"]: targetValue,
            borderColor: "rgba(79, 70, 229, 0.8)", // Indigo color for better appearance
            borderWidth: 2,
            borderDash: [6, 4], // More elegant dashed pattern
            // Add a subtle shadow to the line
            shadowOffsetX: 0,
            shadowOffsetY: 1,
            shadowBlur: 3,
            shadowColor: "rgba(0, 0, 0, 0.2)",
            label: {
              content: `Target: ${targetValue.toLocaleString()}`,
              enabled: true,
              position: isHorizontal ? "center" : "end",
              font: {
                size: window.innerWidth < 640 ? 10 : 12,
                weight: "bold",
                family: "'Inter', sans-serif", // More modern font
              },
              color: "#4338ca", // Indigo text color
              backgroundColor: "rgba(255, 255, 255, 0.95)",
              padding: 6,
              borderRadius: 4,
              borderWidth: 1,
              borderColor: "rgba(79, 70, 229, 0.3)",
              // Add a subtle shadow to the label
              shadowOffsetX: 0,
              shadowOffsetY: 2,
              shadowBlur: 4,
              shadowColor: "rgba(0, 0, 0, 0.1)",
            },
          }
        }
      })
    }

    const newOptions = {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: chartType === "horizontal" ? "y" : "x", // Horizontal or vertical bars
      animation: {
        duration: 100, // Changed from 10 to 150 - moderate speed
        easing: "linear",
        onProgress: (animation) => {
          if (animation.currentStep === animation.numSteps) {
            setIsLoading(false)
          }
        },
      },
      // Set cursor to pointer on hover
      onHover: (event, chartElements) => {
        event.native.target.style.cursor = chartElements.length ? "pointer" : "default"
      },
      scales: {
        x: {
          stacked: false,
          grid: {
            display: true,
            drawOnChartArea: true,
            color: "rgba(0, 0, 0, 0.05)",
          },
          ticks: {
            autoSkip: chartType === "vertical", // Skip labels in vertical mode to prevent overlap
            maxRotation: chartType === "horizontal" ? 0 : 45,
            minRotation: chartType === "horizontal" ? 0 : 45,
            font: {
              size: window.innerWidth < 640 ? 11 : 13,
              weight: "bold",
            },
            padding: 8,
            color: "#4b5563",
            callback: function (value, index) {
              // Format large numbers with k suffix
              if (chartType === "horizontal") {
                if (value >= 1000000) {
                  return (value / 1000000).toFixed(1) + "M"
                }
                if (value >= 1000) {
                  return (value / 1000).toFixed(1) + "k"
                }
                return value
              } else {
                // For vertical chart, limit label length
                const label = this.getLabelForValue(index)
                if (!label) return ""

                // If we have too many bars, show fewer labels
                if (processedData.labels.length > 5 && index % 2 !== 0) {
                  return ""
                }

                return label
              }
            },
          },
        },
        y: {
          stacked: false,
          grid: {
            display: true,
            drawOnChartArea: true,
            color: "rgba(0, 0, 0, 0.05)",
          },
          ticks: {
            font: {
              size: window.innerWidth < 640 ? 11 : 13,
              weight: "bold",
            },
            padding: 8,
            color: "#4b5563",
            callback: function (value, index) {
              // For horizontal chart, y-axis shows labels
              // For vertical chart, format large numbers with k suffix
              if (chartType === "vertical") {
                if (value >= 1000000) {
                  return (value / 1000000).toFixed(1) + "M"
                }
                if (value >= 1000) {
                  return (value / 1000).toFixed(1) + "k"
                }
                return value
              } else {
                return this.getLabelForValue(index)
              }
            },
          },
          beginAtZero: true,
          suggestedMax: chartType === "horizontal" ? undefined : maxY,
        },
      },
      plugins: {
        legend: {
          display: false, // Hide default legend, we'll create our own
        },
        tooltip: {
          enabled: true, // Ensure tooltips are enabled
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
          // Make sure tooltips show for zero values
          filter: (tooltipItem) => {
            return true // Show tooltip for all items, including zero values
          },
          // Ensure tooltips are displayed for all items, including those with zero values
          mode: "nearest",
          intersect: false,
          callbacks: {
            title: (tooltipItems) => {
              // Show full label in tooltip
              const index = tooltipItems[0].dataIndex
              return processedData?.fullLabels?.[index] || tooltipItems[0].label
            },
            label: (context) => {
              let label = context.dataset.label || ""
              if (label) {
                label += ": "
              }

              // Get the value based on chart type
              const value = chartType === "horizontal" ? context.parsed.x : context.parsed.y

              // Always show the value, even if it's zero
              label += value !== null && value !== undefined ? value.toLocaleString() : "0"

              // Add KPI name if available
              if (processedData?.kpiNames && processedData.kpiNames[context.dataIndex]) {
                label += ` (${processedData.kpiNames[context.dataIndex]})`
              }

              // Add target value
              const targetValue = processedData?.targetValues?.[context.dataIndex]
              if (targetValue) {
                label += `\nTarget: ${targetValue.toLocaleString()}`

                // Add percentage of target achieved
                const percentage = value > 0 ? ((value / targetValue) * 100).toFixed(1) : "0.0"
                label += ` (${percentage}%)`

                // Add performance indicator
                if (value >= targetValue) {
                  label += " ✓ Exceeding target"
                } else if (value >= targetValue * 0.75) {
                  label += " ↗ Good progress"
                } else if (value >= targetValue * 0.5) {
                  label += " → Average progress"
                } else {
                  label += " ↘ Below target"
                }
              }

              return label
            },
          },
        },
        annotation: {
          annotations: annotations,
        },
        datalabels: {
          display: (context) => {
            // Show data labels for non-zero values
            const value = context.dataset.data[context.dataIndex]
            return value > 0
          },
          color: "#111827",
          font: {
            weight: "bold",
            size: window.innerWidth < 640 ? 10 : 11,
          },
          formatter: (value) => {
            if (value === 0) return ""
            if (value >= 1000000) {
              return (value / 1000000).toFixed(1) + "M"
            }
            if (value >= 1000) {
              return (value / 1000).toFixed(1) + "k"
            }
            return value.toLocaleString()
          },
          anchor: chartType === "horizontal" ? "end" : "end",
          align: chartType === "horizontal" ? "end" : "top",
          offset: 4,
        },
      },
      layout: {
        padding: {
          left: 10,
          right: 30,
          top: 20,
          bottom: chartType === "vertical" ? 30 : 10, // More padding for vertical chart labels
        },
      },
      barPercentage: chartType === "vertical" ? 0.7 : 0.8, // Thinner bars for vertical chart
      categoryPercentage: chartType === "vertical" ? 0.7 : 0.8,
    }
    setChartOptions(newOptions)
  }, [filteredData, processedData, chartType])

  // Add custom CSS for cursor pointer on chart elements
  useEffect(() => {
    // Add a style tag to set cursor to pointer for chart elements
    const styleTag = document.createElement("style")
    styleTag.innerHTML = `
      #chart-container canvas {
        cursor: default;
      }
      #chart-container .chartjs-tooltip {
        pointer-events: none;
      }
      /* Make sure empty bars are still interactive */
      #chart-container .chartjs-render-monitor {
        pointer-events: all;
      }
      /* Animation delay for loading spinners */
      .animation-delay-150 {
        animation-delay: 150ms;
      }
      .animation-delay-300 {
        animation-delay: 300ms;
      }
    `
    document.head.appendChild(styleTag)

    return () => {
      document.head.removeChild(styleTag)
    }
  }, [])

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (chartRef.current) {
        chartRef.current.update()
      }
    }
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  let content = null
  if (!canViewDashboard) {
    content = <div className="py-10 text-center"></div>
  }

  // Make chart data available for reports
  useEffect(() => {
    if (processedData && processedData.labels && processedData.labels.length > 0) {
      // Store a simplified version of the chart data for reporting
      const reportData = {
        labels: processedData.labels,
        datasets: processedData.datasets,
        targetValues: processedData.targetValues,
        kpiNames: processedData.kpiNames,
        fullLabels: processedData.fullLabels,
        uniqueKpiNames: processedData.uniqueKpiNames,
      }

      // Make it available to the parent component via a ref or callback if provided
      if (props.onChartDataReady) {
        props.onChartDataReady(reportData)
      }
    }
  }, [processedData, props.onChartDataReady])

  return (
    <div
      id="chart-container"
      className="w-full bg-gradient-to-br from-white to-gray-50 p-6 rounded-xl shadow-sm mt-5 border border-gray-100 hover:shadow-md transition-all duration-300 relative overflow-hidden"
    >
      {content}
      {/* Decorative accent */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-400 to-green-500"></div>
      <div className="absolute top-0 right-0 w-64 h-64 bg-green-50 rounded-full -mr-32 -mt-32 opacity-20"></div>

      <div className="relative">
        <div className="flex items-center mb-4">
          <div className="w-1 h-6 bg-gradient-to-b from-green-500 to-green-300 rounded-full mr-3"></div>
          <h4 className="text-xl text-gray-700 font-bold">Overall Branch Performance</h4>
        </div>

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
          <div className="mb-3 sm:mb-0">
            <p className="text-sm text-gray-500">
              Showing performance metrics for <span className="font-medium text-gray-700">{selectedBranchName}</span>
              {selectedKpiName && (
                <>
                  {" "}
                  - <span className="font-medium text-green-600">{selectedKpiName}</span>
                </>
              )}
            </p>
            <div className="flex items-center mt-2 text-sm text-gray-600">
              <div className="w-8 h-0.5 border-t-2 border-dashed border-indigo-500 mr-2"></div>
              <span className="text-indigo-700 text-xs">Dashed line indicates target value</span>
            </div>
          </div>

          {/* Chart controls */}
          <div className="flex flex-wrap gap-3">
            {/* Chart type toggle */}
            <div className="flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-lg border border-gray-100 shadow-sm">
              <label className="text-sm text-gray-600 whitespace-nowrap">Chart type:</label>
              <div className="flex rounded-md overflow-hidden border border-gray-200">
                <button
                  onClick={() => handleChartTypeChange("horizontal")}
                  className={`px-3 py-1 text-xs font-medium ${
                    chartType === "horizontal" ? "bg-green-500 text-white" : "bg-white text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  Horizontal
                </button>
                <button
                  onClick={() => handleChartTypeChange("vertical")}
                  className={`px-3 py-1 text-xs font-medium ${
                    chartType === "vertical" ? "bg-green-500 text-white" : "bg-white text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  Vertical
                </button>
              </div>
            </div>

            {/* KPI legend toggle */}
            <div className="flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-lg border border-gray-100 shadow-sm">
              <label className="text-sm text-gray-600 whitespace-nowrap">Show KPI legend:</label>
              <div className="relative inline-block w-10 mr-2 align-middle select-none">
                <input
                  type="checkbox"
                  id="toggle-kpi-legend"
                  checked={showKpiLegend}
                  onChange={() => setShowKpiLegend(!showKpiLegend)}
                  className="sr-only"
                />
                <label
                  htmlFor="toggle-kpi-legend"
                  className={`block overflow-hidden h-5 rounded-full cursor-pointer ${showKpiLegend ? "bg-green-500" : "bg-gray-300"}`}
                >
                  <span
                    className={`block h-5 w-5 rounded-full bg-white shadow transform transition-transform ${showKpiLegend ? "translate-x-5" : "translate-x-0"}`}
                  ></span>
                </label>
              </div>
            </div>

            {/* Bars per page control */}
            <div className="flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-lg border border-gray-100 shadow-sm">
              <label htmlFor="barsPerPage" className="text-sm text-gray-600 whitespace-nowrap">
                Bars per page:
              </label>
              <select
                id="barsPerPage"
                value={barsPerPage}
                onChange={(e) => setBarsPerPage(Number(e.target.value))}
                className="p-1 bg-white border border-gray-200 rounded text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="3">3</option>
                <option value="4">4</option>
                <option value="5">5</option>
                <option value="6">6</option>
                <option value="8">8</option>
              </select>
            </div>
          </div>
        </div>

        {/* Department Legend */}
        {showKpiLegend && processedData && processedData.departments && processedData.departments.length > 0 && (
          <div className="mb-4 p-3 bg-white rounded-lg border border-gray-100 shadow-sm">
            <div className="flex justify-between items-center mb-2">
              <h5 className="text-sm font-medium text-gray-700">Department Legend</h5>
              {selectedDepartment && (
                <button
                  onClick={() => setSelectedDepartment(null)}
                  className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-2 py-1 rounded-md flex items-center gap-1 transition-colors"
                >
                  <span>Clear selection</span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-3 w-3"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-3">
              {processedData.departments.map((department, index) => {
                // Get the department color from processedData
                const deptColor = processedData.departmentColors[department]
                const deptColorSolid = deptColor ? deptColor.replace("0.7", "1") : "rgba(16, 185, 129, 1)"
                const deptColorLight = deptColor ? deptColor.replace("0.7", "0.15") : "rgba(16, 185, 129, 0.15)"
                const deptColorBorder = deptColor ? deptColor.replace("0.7", "0.3") : "rgba(16, 185, 129, 0.3)"

                return (
                  <div
                    key={index}
                    className={`flex items-center px-3 py-1.5 rounded-full cursor-pointer transition-all duration-200 ${
                      selectedDepartment === department ? "shadow-sm border" : "hover:shadow-sm border"
                    }`}
                    style={{
                      backgroundColor: selectedDepartment === department ? deptColorLight : "white",
                      borderColor: selectedDepartment === department ? deptColorBorder : "#e5e7eb",
                    }}
                    onClick={() => setSelectedDepartment(selectedDepartment === department ? null : department)}
                  >
                    <div className="w-3 h-3 rounded-full mr-1.5" style={{ backgroundColor: deptColorSolid }}></div>
                    <span
                      className={`text-xs ${selectedDepartment === department ? "font-medium" : ""}`}
                      style={{
                        color: selectedDepartment === department ? deptColorSolid.replace("1)", "0.9)") : "#374151",
                      }}
                    >
                      {department}
                    </span>
                  </div>
                )
              })}
              {processedData.departments.length === 0 && (
                <div className="text-xs text-gray-500 italic">No department data available</div>
              )}
            </div>
          </div>
        )}

        {/* Chart Container */}
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-4 mb-4">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-[450px] bg-gray-50/50 rounded-lg border border-gray-100">
              <div className="w-16 h-16 relative mb-4">
                <div className="absolute top-0 left-0 w-full h-full rounded-full border-4 border-t-green-500 border-r-green-300 border-b-green-200 border-l-green-400 animate-spin"></div>
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full border-4 border-t-transparent border-r-green-400 border-b-green-500 border-l-transparent animate-spin animation-delay-150"></div>
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full border-4 border-t-green-200 border-r-transparent border-b-transparent border-l-green-300 animate-spin animation-delay-300"></div>
              </div>
              <h3 className="text-lg font-medium text-gray-700 mb-2">Loading chart data...</h3>
              <p className="text-sm text-gray-500 text-center max-w-md px-6">
                {selectedKpi
                  ? "Preparing performance metrics for the selected KPI"
                  : "Preparing branch performance overview"}
              </p>
              <div className="mt-4 w-48 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-green-400 to-green-500 animate-pulse"></div>
              </div>
            </div>
          ) : !processedData ||
            !processedData.labels ||
            processedData.labels.length === 0 ||
            !chartOptions ||
            Object.keys(chartOptions).length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[450px] bg-gray-50 rounded-lg">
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
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0  2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
              <p className="text-gray-500 text-lg font-medium">No chart data available</p>
              <p className="text-gray-400 text-sm mt-1">
                {selectedKpi
                  ? "No data available for the selected KPI"
                  : "Try selecting a different branch or date range"}
              </p>
            </div>
          ) : (
            <div className="h-[450px]">
              {(() => {
                try {
                  return (
                    <Bar
                      ref={chartRef}
                      data={processedData}
                      options={chartOptions}
                      plugins={[ChartDataLabels]}
                      key={`chart-${chartType}-${currentPage}-${selectedKpi || "all"}-${showKpiLegend}`} // Restore key for proper re-rendering
                    />
                  )
                } catch (error) {
                  console.error("Error rendering chart:", error)
                  return (
                    <div className="flex flex-col items-center justify-center h-full bg-red-50 rounded-lg border border-red-100">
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
                      <p className="text-red-600 font-medium mb-2">Error rendering chart</p>
                      <p className="text-red-500 text-sm text-center max-w-md px-4">
                        There was a problem displaying the chart. Please try changing the chart type or refreshing the
                        page.
                      </p>
                    </div>
                  )
                }
              })()}
            </div>
          )}
        </div>

        {/* Pagination Controls - Fixed to prevent overlap */}
        {processedData && processedData.labels.length > 0 && (
          <div className="flex justify-between items-center mt-4">
            <button
              onClick={handlePrevPage}
              disabled={currentPage === 0 || selectedDepartment !== null}
              className="flex items-center gap-1 px-4 py-2 rounded-lg bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:bg-gray-100 disabled:text-gray-400 transition-colors duration-150 shadow-sm cursor-pointer"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Previous
            </button>

            <div className="px-4 py-2 bg-gray-50 rounded-lg border border-gray-100 text-sm text-gray-600">
              {selectedDepartment ? (
                <span>
                  Showing <span className="font-medium text-green-700">{selectedDepartment}</span> department
                </span>
              ) : (
                <>
                  Page <span className="font-medium text-gray-800">{currentPage + 1}</span> of{" "}
                  <span className="font-medium text-gray-800">{totalPages}</span>
                </>
              )}
            </div>

            <button
              onClick={handleNextPage}
              disabled={currentPage === totalPages - 1 || selectedDepartment !== null}
              className="flex items-center gap-1 px-4 py-2 rounded-lg bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:bg-gray-100 disabled:text-gray-400 transition-colors duration-150 shadow-sm cursor-pointer"
            >
              Next
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        )}

        {/* Chart explanation */}
        {processedData && processedData.labels.length > 0 && (
          <div className="mt-6 bg-green-50 p-4 rounded-lg border border-green-100">
            <h5 className="text-sm font-medium text-green-800 mb-2">How to read this chart</h5>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ul className="text-xs text-green-700 space-y-1 list-disc pl-4">
                <li>Each bar represents a performance metric for a specific KPI</li>
                <li>Bars are color-coded by KPI type (see legend above)</li>
                <li>Dashed indigo lines indicate target values</li>
                <li>Hover over any bar (including empty ones) to see detailed information</li>
                <li>Toggle between horizontal and vertical views for different perspectives</li>
              </ul>
              <ul className="text-xs text-green-700 space-y-1 list-disc pl-4">
                <li>Horizontal view is recommended for many data points or long labels</li>
                <li>Vertical view provides a traditional bar chart perspective</li>
                <li>Use pagination controls to navigate through all data points</li>
                <li>Adjust bars per page to see more or fewer metrics at once</li>
                <li>Toggle the KPI legend to identify different metric types</li>
                <li>Click on a department in the legend to filter data for that department</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
