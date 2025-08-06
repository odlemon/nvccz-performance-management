"use client"

import { useEffect, useRef, useState } from "react"
import { Bar } from "react-chartjs-2"
import { usePermissions } from "../utils/PermissionsContext"
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from "chart.js"
import ChartDataLabels from "chartjs-plugin-datalabels"
import annotationPlugin from "chartjs-plugin-annotation"

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, annotationPlugin, ChartDataLabels)

export const Chart = ({ data }) => {
  const { permissions } = usePermissions()
  const chartRef = useRef(null)
  const containerRef = useRef(null)
  const [chartOptions, setChartOptions] = useState({})
  const [currentPage, setCurrentPage] = useState(0)

  // Pagination logic
  const barsPerPage = 10
  const totalPages = Math.ceil(data.labels.length / barsPerPage)

  // Slice data for the current page
  const paginatedData = {
    labels: data.labels.slice(currentPage * barsPerPage, (currentPage + 1) * barsPerPage),
    datasets: data.datasets.map((dataset) => ({
      ...dataset,
      data: dataset.data.slice(currentPage * barsPerPage, (currentPage + 1) * barsPerPage),
    })),
    targetValues: data.targetValues.slice(currentPage * barsPerPage, (currentPage + 1) * barsPerPage),
    maxY: data.maxY,
  }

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

  // Scroll functionality
  const scrollLeft = () => {
    if (containerRef.current) {
      containerRef.current.scrollBy({ left: -200, behavior: "smooth" })
    }
  }

  const scrollRight = () => {
    if (containerRef.current) {
      containerRef.current.scrollBy({ left: 200, behavior: "smooth" })
    }
  }

  // Chart options
  useEffect(() => {
    if (!data) {
      console.warn("No data provided for the chart.")
      return
    }

    const maxY = data.maxY
    const annotations = {}
    paginatedData.labels.forEach((label, index) => {
      const targetValue = paginatedData.targetValues[index]
      annotations[`target-${index}`] = {
        type: "line",
        xMin: index - 0.5,
        xMax: index + 0.5,
        yMin: targetValue,
        yMax: targetValue,
        borderColor: "blue",
        borderWidth: 2,
        label: {
          content: `Target: ${targetValue}`,
          enabled: true,
          position: "center",
          font: {
            size: window.innerWidth < 640 ? 8 : 10,
          },
          color: "red",
          backgroundColor: "rgba(255,255,255,0.7)",
          padding: 2,
        },
      }
    })

    const newOptions = {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 80, // Set the duration to 500ms (adjust as needed)
        easing: "easeOutBounce", // You can choose different easing functions
      },
      scales: {
        x: {
          stacked: false,
          grid: {
            display: true,
            drawOnChartArea: true,
            color: "rgba(0, 0, 0, 0.1)",
          },
          ticks: {
            autoSkip: false, // Ensure all labels are shown
            maxRotation: 45,
            minRotation: 45,
            font: {
              size: window.innerWidth < 640 ? 8 : 11,
            },
            padding: 5,
          },
        },
        y: {
          beginAtZero: true,
          suggestedMax: maxY,
          ticks: {
            font: {
              size: window.innerWidth < 640 ? 8 : 12,
            },
          },
        },
      },
      plugins: {
        legend: {
          position: "top",
          labels: {
            font: {
              size: window.innerWidth < 640 ? 10 : 12,
            },
          },
        },
        tooltip: {
          callbacks: {
            label: (context) => {
              let label = context.dataset.label || ""
              if (label) {
                label += ": "
              }
              if (context.parsed.y !== null) {
                label += `${context.parsed.y}`
              }
              return label
            },
          },
        },
        annotation: {
          annotations: annotations,
        },
      },
      layout: {
        padding: {
          bottom: 15,
        },
      },
      barPercentage: 0.9,
      categoryPercentage: 0.9,
    }
    setChartOptions(newOptions)
  }, [data])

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

  // Check permissions
  if (!permissions.includes("can view dashboard")) {
    return <div className="py-10 text-center"></div>
  }

  return (
    <div id="chart-container" className="w-full bg-white p-4 rounded shadow-sm mt-5 relative">
      <h4 className="text-xl text-gray-500 font-bold mb-2">Overall Branch Performance</h4>

      {/* Pagination Controls */}
      <div className="flex justify-center gap-4 mb-4">
        <button
          onClick={handlePrevPage}
          disabled={currentPage === 0}
          className="bg-gray-200 px-4 py-2 rounded-md shadow-md hover:bg-gray-300 disabled:opacity-50"
        >
          Previous
        </button>
        <span className="flex items-center">
          Page {currentPage + 1} of {totalPages}
        </span>
        <button
          onClick={handleNextPage}
          disabled={currentPage === totalPages - 1}
          className="bg-gray-200 px-4 py-2 rounded-md shadow-md hover:bg-gray-300 disabled:opacity-50"
        >
          Next
        </button>
      </div>

      {/* Scroll Buttons */}
      <button
        onClick={scrollLeft}
        className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-white p-3 rounded-full shadow-lg hover:bg-gray-100 transition-all"
        style={{ zIndex: 10 }}
      >
        <span className="text-2xl text-gray-700">&larr;</span>
      </button>
      <button
        onClick={scrollRight}
        className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-white p-3 rounded-full shadow-lg hover:bg-gray-100 transition-all"
        style={{ zIndex: 10 }}
      >
        <span className="text-2xl text-gray-700">&rarr;</span>
      </button>

      {/* Scrollable Chart Container */}
      <div ref={containerRef} style={{ overflowX: "auto", width: "100%", position: "relative" }}>
        <div style={{ minWidth: `${paginatedData.labels.length * 100}px`, height: "400px" }}>
          <Bar ref={chartRef} data={paginatedData} options={chartOptions} />
        </div>
      </div>
    </div>
  )
}

