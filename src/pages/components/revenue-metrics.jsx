"use client"

import { useState, useEffect } from "react"
import { usePermissions } from "../../utils/PermissionsContext"
import { useGetMetricQuery, useGetPercentQuery } from "../../redux/slices/api/metricApiSlice"
import { Line } from "react-chartjs-2"
import ChartDataLabels from "chartjs-plugin-datalabels"
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  TimeScale,
} from "chart.js"
import "chartjs-adapter-date-fns"
import { Calendar, BarChart2, TrendingUp, Filter, Info } from 'lucide-react'

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  TimeScale,
  ChartDataLabels,
)

const formatNumber = (value, selectedKpiObj = null) => {
  const formattedValue = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)

  // Only show unit symbol if a specific KPI is selected and it has a unitSymbol
  if (selectedKpiObj && selectedKpiObj.unitSymbol) {
    if (selectedKpiObj.unitPosition === "prefix") {
      return `${selectedKpiObj.unitSymbol}${formattedValue}`
    } else if (selectedKpiObj.unitPosition === "suffix") {
      return `${formattedValue}${selectedKpiObj.unitSymbol}`
    }
  }

  return formattedValue
}

export const RevenueMetrics = ({
  overallMonetaryTotals,
  overallPercentageTotals,
  kpis,
  kpiSummary,
  onKpiChange,
  selectedBranch,
  setSelectedBranch,
}) => {
  const [selectedKpi, setSelectedKpi] = useState("")
  const [selectedKpiType, setSelectedKpiType] = useState("")
  const [filteredKpis, setFilteredKpis] = useState([])
  const [timeRange, setTimeRange] = useState("thisMonth") // "thisMonth", "week", "month", "quarter", "year"
  const [showInfoTooltip, setShowInfoTooltip] = useState(false)

  // Fetch metric data from API
  const { data: metricData, isLoading: isLoadingMetric } = useGetMetricQuery(
    { branch: selectedBranch },
    { skip: !selectedBranch },
  )

  // Fetch percentage data from API
  const { data: percentData, isLoading: isLoadingPercent } = useGetPercentQuery(
    { branch: selectedBranch },
    { skip: !selectedBranch },
  )

  const { permissions } = usePermissions()

  // Set the default branch and KPI when the component mounts
  useEffect(() => {
    if (selectedBranch) {
      // Filter KPIs for the selected branch
      const filtered = kpis.filter((kpi) => kpi.branch === selectedBranch)
      setFilteredKpis(filtered)

      if (!selectedKpi) {
        setSelectedKpi("")
        setSelectedKpiType("")
        onKpiChange("")
      } else {
        const kpiStillValid = filtered.some((kpi) => kpi._id === selectedKpi)

        if (!kpiStillValid) {
          setSelectedKpi("")
          setSelectedKpiType("")
          onKpiChange("")
        }
      }
    }
  }, [selectedBranch, kpis, onKpiChange, selectedKpi])

  const handleKpiChange = (kpiId) => {
    setSelectedKpi(kpiId)

    if (kpiId) {
      const selectedKpiObj = filteredKpis.find((kpi) => kpi._id === kpiId)
      setSelectedKpiType(selectedKpiObj?.type || "")
    } else {
      setSelectedKpiType("")
    }

    onKpiChange(kpiId)
  }

  // Process metric data for time series line chart
  const processMetricChartData = () => {
    if (!metricData || !metricData.data) {
      return {
        datasets: [],
      }
    }

    // Find data for the selected branch
    const branchData = metricData.data.find((branch) => branch.branchName === selectedBranch)
    if (!branchData) {
      return {
        datasets: [],
      }
    }

    // Filter KPIs based on selection and type (Metric)
    let kpisToShow = branchData.kpis.filter((kpi) => kpi.kpiType === "Metric")

    // If no specific KPI is selected, aggregate all metric KPIs
    if (!selectedKpi) {
      // Create a combined dataset for all metric KPIs
      const combinedDataPoints = {}

      // Aggregate data points by date
      kpisToShow.forEach((kpi) => {
        kpi.dataPoints.forEach((point) => {
          const dateKey = new Date(point.date).toISOString().split("T")[0]

          if (!combinedDataPoints[dateKey]) {
            combinedDataPoints[dateKey] = {
              date: new Date(point.date),
              weightedValue: 0,
              objectiveCount: 0,
              objectives: [],
            }
          }

          combinedDataPoints[dateKey].weightedValue += point.weightedValue
          combinedDataPoints[dateKey].objectiveCount += 1
          combinedDataPoints[dateKey].objectives.push(point.taskTitle || "Unnamed objective")
        })
      })

      // Convert to array and sort by date
      const sortedDataPoints = Object.values(combinedDataPoints).sort((a, b) => a.date - b.date)

      // Create a single dataset for all metric KPIs
      return {
        datasets: [
          {
            label: "All Metric KPIs",
            data: sortedDataPoints.map((point) => ({
              x: point.date,
              y: point.weightedValue,
              objectiveCount: point.objectiveCount,
              objectives: point.objectives,
            })),
            borderColor: "rgba(56, 178, 172, 1)", // teal
            backgroundColor: "rgba(56, 178, 172, 0.1)",
            fill: true,
            tension: 0.4,
            pointRadius: 5,
            pointHoverRadius: 8,
            borderWidth: 2,
            datalabels: {
              display: true,
              align: "top",
              formatter: (value) => {
                const selectedKpiObj = selectedKpi ? filteredKpis.find(kpi => kpi._id === selectedKpi) : null
                return formatNumber(value.y, selectedKpiObj)
              },
              color: "rgba(56, 178, 172, 1)",
              font: {
                weight: "bold",
                size: 10,
              },
              padding: 6,
              borderRadius: 4,
              backgroundColor: "rgba(56, 178, 172, 0.1)",
            },
          },
        ],
      }
    } else {
      // Show only the selected KPI
      kpisToShow = kpisToShow.filter((kpi) => kpi.kpiId === selectedKpi)
    }

    // Create datasets for each KPI
    const datasets = []

    kpisToShow.forEach((kpi, kpiIndex) => {
      // Sort data points by date
      const sortedDataPoints = [...kpi.dataPoints].sort((a, b) => new Date(a.date) - new Date(b.date))

      // Generate a color based on index
      const colors = [
        "rgba(56, 178, 172, 1)", // teal
        "rgba(49, 130, 206, 1)", // blue
        "rgba(121, 80, 242, 1)", // purple
        "rgba(237, 100, 166, 1)", // pink
        "rgba(246, 173, 85, 1)", // orange
        "rgba(72, 187, 120, 1)", // green
      ]
      const color = colors[kpiIndex % colors.length]

      // Create a dataset with proper time series format
      datasets.push({
        label: kpi.kpiName,
        data: sortedDataPoints.map((point) => ({
          x: new Date(point.date), // Date on x-axis
          y: point.weightedValue, // Value on y-axis
          taskTitle: point.taskTitle,
          originalValue: point.originalValue,
        })),
        borderColor: color,
        backgroundColor: color.replace("1)", "0.1)"),
        fill: true,
        tension: 0.4,
        pointRadius: 5,
        pointHoverRadius: 8,
        borderWidth: 2,
        datalabels: {
          display: true,
          align: "top",
          formatter: (value) => {
            const selectedKpiObj = selectedKpi ? filteredKpis.find(kpi => kpi._id === selectedKpi) : null
            return formatNumber(value.y, selectedKpiObj)
          },
          color: (context) => context.dataset.borderColor,
          font: {
            weight: "bold",
            size: 10,
          },
          padding: 6,
          borderRadius: 4,
          backgroundColor: (context) => {
            const color = context.dataset.borderColor
            return color.replace("1)", "0.1)")
          },
        },
      })
    })

    return {
      datasets,
    }
  }

  // Process percentage data for time series line chart
  const processPercentChartData = () => {
    if (!percentData || !percentData.data) {
      return {
        datasets: [],
      }
    }

    // Find data for the selected branch
    const branchData = percentData.data.find((branch) => branch.branchName === selectedBranch)
    if (!branchData) {
      return {
        datasets: [],
      }
    }

    // Filter KPIs based on selection
    let kpisToShow = branchData.kpis

    // If no specific KPI is selected, aggregate all percentage KPIs
    if (!selectedKpi) {
      // Create a combined dataset for all percentage KPIs
      const combinedDataPoints = {}

      // Aggregate data points by date
      kpisToShow.forEach((kpi) => {
        kpi.dataPoints.forEach((point) => {
          const dateKey = new Date(point.date).toISOString().split("T")[0]

          if (!combinedDataPoints[dateKey]) {
            combinedDataPoints[dateKey] = {
              date: new Date(point.date),
              completedTasks: 0,
              totalTasks: 0,
              objectives: [],
            }
          }

          combinedDataPoints[dateKey].completedTasks += point.completedTasks || 0
          combinedDataPoints[dateKey].totalTasks += point.totalTasks || 0
          if (point.taskTitle) {
            combinedDataPoints[dateKey].objectives.push(point.taskTitle)
          }
        })
      })

      // Convert to array and sort by date
      const sortedDataPoints = Object.values(combinedDataPoints).sort((a, b) => a.date - b.date)

      // Create a single dataset for all percentage KPIs
      return {
        datasets: [
          {
            label: "All Percentage KPIs",
            data: sortedDataPoints.map((point) => ({
              x: point.date,
              y: point.totalTasks > 0 ? (point.completedTasks / point.totalTasks) * 100 : 0,
              completedTasks: point.completedTasks,
              totalTasks: point.totalTasks,
              fraction: `${point.completedTasks}/${point.totalTasks}`,
              objectives: point.objectives,
            })),
            borderColor: "rgba(121, 80, 242, 1)", // purple
            backgroundColor: "rgba(121, 80, 242, 0.1)",
            fill: true,
            tension: 0.4,
            pointRadius: 5,
            pointHoverRadius: 8,
            borderWidth: 2,
            datalabels: {
              display: true,
              align: "top",
              formatter: (value) => value.fraction,
              color: "rgba(121, 80, 242, 1)",
              font: {
                weight: "bold",
                size: 10,
              },
              padding: 6,
              borderRadius: 4,
              backgroundColor: "rgba(121, 80, 242, 0.1)",
            },
          },
        ],
      }
    } else {
      // Show only the selected KPI
      kpisToShow = kpisToShow.filter((kpi) => kpi.kpiId === selectedKpi)
    }

    // Create datasets for each KPI
    const datasets = []

    kpisToShow.forEach((kpi, kpiIndex) => {
      // Sort data points by date
      const sortedDataPoints = [...kpi.dataPoints].sort((a, b) => new Date(a.date) - new Date(b.date))

      // Generate a color based on index
      const colors = [
        "rgba(121, 80, 242, 1)", // purple
        "rgba(246, 173, 85, 1)", // orange
        "rgba(237, 100, 166, 1)", // pink
        "rgba(56, 178, 172, 1)", // teal
        "rgba(49, 130, 206, 1)", // blue
        "rgba(72, 187, 120, 1)", // green
      ]
      const color = colors[kpiIndex % colors.length]

      // Create a dataset with proper time series format
      datasets.push({
        label: kpi.kpiName,
        data: sortedDataPoints.map((point) => ({
          x: new Date(point.date), // Date on x-axis
          y: point.weightedPercent, // Percentage value on y-axis
          taskTitle: point.taskTitle,
          completedTasks: point.completedTasks,
          totalTasks: point.totalTasks,
          // Store the fraction for display
          fraction: `${point.completedTasks}/${point.totalTasks}`,
        })),
        borderColor: color,
        backgroundColor: color.replace("1)", "0.1)"),
        fill: true,
        tension: 0.4,
        pointRadius: 5,
        pointHoverRadius: 8,
        borderWidth: 2,
        datalabels: {
          display: true,
          align: "top",
          formatter: (value) => value.fraction, // Display as fraction
          color: (context) => context.dataset.borderColor,
          font: {
            weight: "bold",
            size: 10,
          },
          padding: 6,
          borderRadius: 4,
          backgroundColor: (context) => {
            const color = context.dataset.borderColor
            return color.replace("1)", "0.1)")
          },
        },
      })
    })

    return {
      datasets,
    }
  }

  const metricChartData = processMetricChartData()
  const percentChartData = processPercentChartData()

  // Time series chart options
  const metricChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        labels: {
          boxWidth: 12,
          usePointStyle: true,
          pointStyle: "circle",
          padding: 20,
          font: {
            size: 12,
          },
        },
      },
      tooltip: {
        mode: "nearest",
        intersect: false,
        backgroundColor: "rgba(255, 255, 255, 0.95)",
        titleColor: "#1a202c",
        bodyColor: "#4a5568",
        borderColor: "rgba(0, 0, 0, 0.1)",
        borderWidth: 1,
        padding: 12,
        cornerRadius: 8,
        titleFont: {
          size: 14,
          weight: "bold",
        },
        bodyFont: {
          size: 13,
        },
        callbacks: {
          title: (tooltipItems) => {
            const date = new Date(tooltipItems[0].parsed.x)
            return date.toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })
          },
          label: (context) => {
            const point = context.raw
            let label = context.dataset.label || ""
            if (label) {
              label += ": "
            }
            if (point) {
              const selectedKpiObj = selectedKpi ? filteredKpis.find(kpi => kpi._id === selectedKpi) : null
              label += `Value: ${formatNumber(point.y, selectedKpiObj)}`
              if (point.taskTitle) {
                label += `\nObjective: ${point.taskTitle}`
              } else if (point.objectiveCount) {
                label += `\nObjectives: ${point.objectiveCount}`
                if (point.objectives && point.objectives.length > 0) {
                  // Show up to 3 objectives in tooltip
                  const objectivesToShow = point.objectives.slice(0, 3)
                  objectivesToShow.forEach((obj, i) => {
                    label += `\n- ${obj}`
                  })
                  if (point.objectives.length > 3) {
                    label += `\n- and ${point.objectives.length - 3} more...`
                  }
                }
              }
            }
            return label
          },
        },
        displayColors: true,
        caretSize: 8,
      },
      datalabels: {
        display: true,
        color: (context) => context.dataset.borderColor,
        font: {
          weight: "bold",
          size: 10,
        },
        padding: 4,
        formatter: (value) => {
          const selectedKpiObj = selectedKpi ? filteredKpis.find(kpi => kpi._id === selectedKpi) : null
          return formatNumber(value.y, selectedKpiObj)
        },
      },
      title: {
        display: true,
        text: "Metric Values Over Time",
        font: {
          size: 16,
          weight: "bold",
        },
        padding: {
          top: 10,
          bottom: 20,
        },
        color: "#2d3748",
      },
    },
    scales: {
      x: {
        type: "time",
        time: {
          unit:
            timeRange === "week" ? "day" : timeRange === "month" ? "day" : timeRange === "quarter" ? "week" : "month",
          displayFormats: {
            day: "MMM d",
            week: "MMM d",
            month: "MMM yyyy",
          },
          tooltipFormat: "PP",
        },
        title: {
          display: true,
          text: "Date",
          font: {
            size: 14,
            weight: "bold",
          },
          padding: {
            top: 10,
          },
          color: "#4a5568",
        },
        grid: {
          display: true,
          color: "rgba(0, 0, 0, 0.05)",
        },
        ticks: {
          font: {
            size: 12,
          },
          color: "#4a5568",
        },
      },
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: "Metric Value",
          font: {
            size: 14,
            weight: "bold",
          },
          padding: {
            bottom: 10,
          },
          color: "#4a5568",
        },
        grid: {
          color: "rgba(0, 0, 0, 0.05)",
        },
        ticks: {
          callback: (value) => {
            const selectedKpiObj = selectedKpi ? filteredKpis.find(kpi => kpi._id === selectedKpi) : null
            return formatNumber(value, selectedKpiObj)
          },
          font: {
            size: 12,
          },
          color: "#4a5568",
          padding: 8,
        },
      },
    },
    interaction: {
      mode: "nearest",
      axis: "x",
      intersect: false,
    },
    animations: {
      tension: {
        duration: 1000,
        easing: "easeInOutQuad",
      },
    },
    elements: {
      line: {
        borderJoinStyle: "round",
      },
      point: {
        hitRadius: 8,
      },
    },
  }

  // Chart options for percentage chart
  const percentChartOptions = {
    ...metricChartOptions,
    plugins: {
      ...metricChartOptions.plugins,
      title: {
        ...metricChartOptions.plugins.title,
        text: "Objective Completion Ratio Over Time",
      },
      tooltip: {
        ...metricChartOptions.plugins.tooltip,
        callbacks: {
          title: (tooltipItems) => {
            const date = new Date(tooltipItems[0].parsed.x)
            return date.toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })
          },
          label: (context) => {
            const point = context.raw
            let label = context.dataset.label || ""
            if (label) {
              label += ": "
            }
            if (point) {
              label += `${point.fraction} objectives completed`
              if (point.taskTitle) {
                label += `\nObjective: ${point.taskTitle}`
              } else if (point.objectives && point.objectives.length > 0) {
                // Show up to 3 objectives in tooltip
                const objectivesToShow = point.objectives.slice(0, 3)
                label += `\nObjectives:`
                objectivesToShow.forEach((obj, i) => {
                  label += `\n- ${obj}`
                })
                if (point.objectives.length > 3) {
                  label += `\n- and ${point.objectives.length - 3} more...`
                }
              }
            }
            return label
          },
        },
      },
      datalabels: {
        ...metricChartOptions.plugins.datalabels,
        formatter: (value) => value.fraction, // Display as fraction
      },
    },
    scales: {
      ...metricChartOptions.scales,
      y: {
        ...metricChartOptions.scales.y,
        max: 100, // Keep max at 100 for consistency
        title: {
          ...metricChartOptions.scales.y.title,
          text: "Completion Ratio (%)",
        },
        ticks: {
          callback: (value) => `${value}%`,
          font: {
            size: 12,
          },
          color: "#4a5568",
          padding: 8,
        },
      },
    },
  }

  // Filter data based on selected time range
  const filterDataByTimeRange = (datasets) => {
    if (!datasets || datasets.length === 0) return datasets

    const now = new Date()
    let cutoffDate

    switch (timeRange) {
      case "thisMonth": {
        // Set to first day of current month
        const firstDay = new Date(now.getFullYear(), now.getMonth(), 1)
        cutoffDate = firstDay
        break
      }
      case "week":
        cutoffDate = new Date(now.setDate(now.getDate() - 7))
        break
      case "month":
        cutoffDate = new Date(now.setMonth(now.getMonth() - 1))
        break
      case "quarter":
        cutoffDate = new Date(now.setMonth(now.getMonth() - 3))
        break
      case "year":
        cutoffDate = new Date(now.setFullYear(now.getFullYear() - 1))
        break
      default:
        // Default to this month
        cutoffDate = new Date(now.getFullYear(), now.getMonth(), 1)
    }

    // Filter datasets and check if any data remains
    const filteredDatasets = datasets.map((dataset) => ({
      ...dataset,
      data: dataset.data.filter((point) => new Date(point.x) >= cutoffDate),
    }))

    // If all datasets are empty after filtering, return empty array
    if (filteredDatasets.every((dataset) => dataset.data.length === 0)) {
      return []
    }

    return filteredDatasets
  }

  // Apply time range filtering
  const filteredMetricChartData = {
    ...metricChartData,
    datasets: filterDataByTimeRange(metricChartData.datasets),
  }

  const filteredPercentChartData = {
    ...percentChartData,
    datasets: filterDataByTimeRange(percentChartData.datasets),
  }

  // Determine which charts to show based on KPI type
  const showMetricsChart = !selectedKpi || selectedKpiType === "" || selectedKpiType === "Metric"
  const showPercentageChart = !selectedKpi || selectedKpiType === "" || selectedKpiType === "Percentage"

  if (!permissions.includes("can view dashboard")) {
    return <div className="py-10 text-center"></div>
  }

  return (
    <div className="w-full bg-white p-6 rounded-xl shadow-sm mt-5 relative border border-gray-100 overflow-hidden">
      {/* Decorative background element */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-green-50 rounded-full -mr-32 -mt-32 opacity-20"></div>

      <div className="relative">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
          <div>
            <h4 className="text-xl text-gray-700 font-bold flex items-center">
              <div className="w-1 h-6 bg-gradient-to-b from-green-500 to-green-300 rounded-full mr-3"></div>
              Branch Performance Metrics
            </h4>
            <p className="text-sm text-gray-500 mt-1 ml-4">
              {selectedKpi
                ? `Showing ${selectedKpiType === "Metric" ? "metric" : "completion ratio"} metrics for selected KPI`
                : "Performance metrics for the selected branch"}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 mt-3 sm:mt-0">
            {/* Time range selector */}
            <div className="relative">
              <div className="flex items-center">
                <Calendar className="absolute left-3 text-gray-500" size={16} />
                <select
                  className={`
                    appearance-none bg-gray-50 border border-gray-200 text-gray-700 
                    py-2 px-4 pl-10 pr-10 rounded-lg focus:outline-none focus:ring-2 
                    focus:ring-green-500 focus:border-transparent transition-all duration-200
                    w-full min-w-[120px] shadow-sm
                  `}
                  onChange={(e) => setTimeRange(e.target.value)}
                  value={timeRange}
                  aria-label="Select time range"
                >
                  <option value="thisMonth">This Month</option>
                  <option value="week">Last Week</option>
                  <option value="month">Last Month</option>
                  <option value="quarter">Last Quarter</option>
                  <option value="year">Last Year</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                  </svg>
                </div>
              </div>
            </div>

            {/* KPI selector */}
            <div className="relative">
              <div className="flex items-center">
                <Filter className="absolute left-3 text-gray-500" size={16} />
                <select
                  className={`
                    appearance-none bg-gray-50 border border-gray-200 text-gray-700 
                    py-2 px-4 pl-10 pr-10 rounded-lg focus:outline-none focus:ring-2 
                    focus:ring-green-500 focus:border-transparent transition-all duration-200
                    w-full min-w-[200px] shadow-sm
                    disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed
                  `}
                  onChange={(e) => handleKpiChange(e.target.value)}
                  value={selectedKpi}
                  disabled={!selectedBranch}
                  aria-label="Select KPI"
                >
                  <option value="">All KPIs</option>
                  {filteredKpis.map((kpi) => (
                    <option key={kpi._id} value={kpi._id}>
                      {kpi.name} {kpi.type ? `(${kpi.type})` : ""}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                  </svg>
                </div>
              </div>
              {!selectedBranch && <p className="absolute text-xs text-gray-500 mt-1">Please select a branch first</p>}
            </div>

            {/* Info tooltip */}
            <div className="relative">
              <button
                className="p-2 bg-gray-50 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
                onMouseEnter={() => setShowInfoTooltip(true)}
                onMouseLeave={() => setShowInfoTooltip(false)}
                aria-label="Show information"
              >
                <Info size={16} />
              </button>
              {showInfoTooltip && (
                <div className="absolute right-0 mt-2 w-64 bg-white p-3 rounded-lg shadow-lg border border-gray-200 z-10 text-xs text-gray-600">
                  <p className="font-semibold mb-1">About these charts:</p>
                  <p className="mb-2">
                    <span className="font-medium">Metrics Chart:</span> Shows metric values collected over time.
                  </p>
                  <p>
                    <span className="font-medium">Completion Ratio Chart:</span> Shows the ratio of completed objectives
                    to total objectives (displayed as fractions).
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 gap-8">
          {/* Metric Chart */}
          {showMetricsChart && (
            <div className="bg-gradient-to-br from-white to-gray-50 p-6 shadow-sm rounded-xl border border-gray-100 hover:shadow-md transition-all duration-300 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-green-100 rounded-full -mr-12 -mt-12 opacity-20"></div>

              <div className="flex items-center mb-5 relative">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-green-400 text-white flex items-center justify-center mr-3 shadow-sm">
                  <BarChart2 className="h-5 w-5" />
                </div>
                <div>
                  <h5 className="text-lg font-semibold text-gray-700">Metrics Over Time</h5>
                  <p className="text-xs text-gray-500">Time series showing metric values collected for each KPI</p>
                </div>
              </div>

              <div className="relative h-[350px]">
                {isLoadingMetric ? (
                  <div className="flex items-center justify-center h-full bg-white rounded-lg border border-gray-100">
                    <div className="flex flex-col items-center">
                      <div className="w-12 h-12 rounded-full border-4 border-gray-200 border-t-green-500 animate-spin mb-3"></div>
                      <p className="text-gray-500 text-sm">Loading metrics data...</p>
                    </div>
                  </div>
                ) : filteredMetricChartData.datasets.length > 0 &&
                  filteredMetricChartData.datasets[0].data.length > 0 ? (
                  <Line data={filteredMetricChartData} options={metricChartOptions} />
                ) : (
                  <div className="flex items-center justify-center h-full bg-white rounded-lg border border-gray-100">
                    <div className="text-center">
                      <svg
                        className="mx-auto h-12 w-12 text-gray-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                      <h3 className="mt-2 text-sm font-medium text-gray-900">No metric data available</h3>
                      <p className="mt-1 text-sm text-gray-500">
                        {selectedBranch
                          ? "No data found for the selected branch and KPI."
                          : "Please select a branch to view data."}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Legend explanation */}
              {filteredMetricChartData.datasets.length > 0 && (
                <div className="mt-6 bg-green-50 p-4 rounded-lg border border-green-100">
                  <p className="text-xs text-gray-600">
                    <span className="font-medium">How to read this chart:</span> Each point represents a metric value
                    collected for an objective. The x-axis shows the date, and the y-axis shows the value. Hover over
                    data points for more details.
                  </p>
                  <p className="text-xs text-gray-600 mt-2">
                    <span className="font-medium">How these are calculated:</span> Metric values are collected from
                    objective activities and weighted based on KPI importance. For individual KPIs, values represent the
                    actual metrics collected. When "All KPIs" is selected, values are aggregated by summing all metric
                    values for each date.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Percentage Chart */}
          {showPercentageChart && (
            <div className="bg-gradient-to-br from-white to-gray-50 p-6 shadow-sm rounded-xl border border-gray-100 hover:shadow-md transition-all duration-300 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-purple-100 rounded-full -mr-12 -mt-12 opacity-20"></div>

              <div className="flex items-center mb-5 relative">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-purple-400 text-white flex items-center justify-center mr-3 shadow-sm">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <div>
                  <h5 className="text-lg font-semibold text-gray-700">Objective Completion Ratio</h5>
                  <p className="text-xs text-gray-500">
                    Shows the ratio of completed objectives to total objectives for each KPI over time
                  </p>
                </div>
              </div>

              <div className="relative h-[350px]">
                {isLoadingPercent ? (
                  <div className="flex items-center justify-center h-full bg-white rounded-lg border border-gray-100">
                    <div className="flex flex-col items-center">
                      <div className="w-12 h-12 rounded-full border-4 border-gray-200 border-t-purple-500 animate-spin mb-3"></div>
                      <p className="text-gray-500 text-sm">Loading completion ratio data...</p>
                    </div>
                  </div>
                ) : filteredPercentChartData.datasets.length > 0 &&
                  filteredPercentChartData.datasets[0].data.length > 0 ? (
                  <Line data={filteredPercentChartData} options={percentChartOptions} />
                ) : (
                  <div className="flex items-center justify-center h-full bg-white rounded-lg border border-gray-100">
                    <div className="text-center">
                      <svg
                        className="mx-auto h-12 w-12 text-gray-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                      <h3 className="mt-2 text-sm font-medium text-gray-900">No completion ratio data available</h3>
                      <p className="mt-1 text-sm text-gray-500">
                        {selectedBranch
                          ? "No data found for the selected branch and KPI."
                          : "Please select a branch to view data."}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Legend explanation */}
              {filteredPercentChartData.datasets.length > 0 && (
                <div className="mt-6 bg-green-50 p-4 rounded-lg border border-green-100">
                  <p className="text-xs text-gray-600">
                    <span className="font-medium">How to read this chart:</span> Each point shows the ratio of completed
                    objectives to total objectives (displayed as fractions like "5/10"). The y-axis shows the percentage
                    equivalent, and the x-axis shows the date.
                  </p>
                  <p className="text-xs text-gray-600 mt-2">
                    <span className="font-medium">How these are calculated:</span> Completion ratios are determined by
                    dividing the number of completed objectives by the total number of objectives for each KPI. When
                    "All KPIs" is selected, the ratios represent the aggregate of all completed objectives divided by
                    all total objectives across all percentage-type KPIs.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}