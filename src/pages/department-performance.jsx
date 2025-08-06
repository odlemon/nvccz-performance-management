"use client"

import { useState, useEffect, useMemo } from "react"
import { Bar } from "react-chartjs-2"
import { usePermissions } from "../utils/PermissionsContext"
import { useGetIndividualDepartmentGraphQuery } from "../redux/slices/api/taskApiSlice"
import ChartDataLabels from "chartjs-plugin-datalabels"
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from "chart.js"
import annotationPlugin from "chartjs-plugin-annotation"

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, annotationPlugin, ChartDataLabels)

export const DepartmentPerformance = ({
  departmentPerformance,
  onDepartmentChange = null,
  selectedBranch,
  selectedKpi,
}) => {
  const { permissions } = usePermissions()
  const { data: individualDepartmentData, isLoading, error } = useGetIndividualDepartmentGraphQuery()
  const [selectedDepartment, setSelectedDepartment] = useState("")
  const [selectedDeptData, setSelectedDeptData] = useState(null)

  const handleDepartmentChange = (e) => {
    const newDepartment = e.target.value
    setSelectedDepartment(newDepartment)

    if (newDepartment === "") {
      setSelectedDeptData(null)
    }

    if (onDepartmentChange) {
      onDepartmentChange(newDepartment)
    }
  }

  useEffect(() => {
    if (selectedKpi) {
      console.log("My KPI:", selectedKpi)
    }
  }, [selectedKpi])

  const deps = individualDepartmentData?.departments

  const filteredDepartments = useMemo(() => {
    return deps?.filter((department) => department?.branch === selectedBranch) || []
  }, [deps, selectedBranch])

  if (isLoading) return <div>Loading...</div>
  if (error) return <div>Error loading data</div>

  // Find the selected department data
  const selectedDeptDataValue = individualDepartmentData?.departments.find(
    (dept) => dept.department === selectedDepartment,
  )

  // Filter KPIs based on the selected KPI
  let processedKpis = []
  if (selectedDeptDataValue && selectedDeptDataValue.kpis) {
    if (selectedKpi) {
      // If a KPI is selected, only include that specific KPI
      processedKpis = selectedDeptDataValue.kpis.filter((kpi) => kpi.id === selectedKpi)
      console.log("Selected KPI:", selectedKpi)
      console.log("dept data:", selectedDeptDataValue)
    } else {
      // If no KPI is selected, include all KPIs
      processedKpis = selectedDeptDataValue.kpis
    }
  }

  // Prepare datasets based on filtered KPIs
  const percentValues = []
  const percentValuesAchievedOnce = []
  const percentValuesAchievedTwice = []
  const monetaryValues = []
  const monetaryValuesAchieved = []

  processedKpis.forEach((kpi) => {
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

  if (percentValues.length > 0) {
    datasets.push(
      {
        label: "Lowest Percentage Achieved",
        data: percentValuesAchievedOnce,
        backgroundColor: "#4CAF50",
        borderRadius: 8,
      },
      {
        label: "Highest Percentage Achieved",
        data: percentValuesAchievedTwice,
        backgroundColor: "#8BC34A",
        borderRadius: 8,
      },
      {
        label: "Target Percentage Value",
        data: percentValues,
        backgroundColor: "#2196F3",
        borderRadius: 8,
      },
    )
  }

  if (monetaryValues.length > 0) {
    datasets.push(
      {
        label: "Target Metric Value",
        data: monetaryValues,
        backgroundColor: "#FFC107",
        borderRadius: 8,
      },
      {
        label: "Metric Value Achieved",
        data: monetaryValuesAchieved,
        backgroundColor: "#FF5722",
        borderRadius: 8,
      },
    )
  }

  const isMobile = window.innerWidth <= 640
  const titleFontSize = isMobile ? 16 : 20
  const labelFontSize = isMobile ? 7 : 14
  const tickFontSize = isMobile ? 10 : 12

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        labels: {
          font: {
            size: labelFontSize,
          },
        },
      },
      title: {
        display: true,
        text: `Department KPI Performance${selectedKpi ? " (Filtered)" : ""}`,
        font: {
          size: titleFontSize,
        },
      },
      datalabels: {
        anchor: "end",
        align: "end",
        color: "white",
        formatter: (value) => (value > 0 ? value : ""),
        font: { weight: "bold" },
      },
    },
    scales: {
      x: {
        ticks: {
          maxRotation: 0,
          minRotation: 0,
          font: {
            size: tickFontSize,
          },
        },
      },
      y: {
        beginAtZero: true,
        ticks: {
          font: { size: tickFontSize },
          padding: 5,
        },
      },
    },
  }

  return (
    <div id="dep-performance" className="w-full bg-white p-6 rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl text-gray-500 font-bold mb-4">Individual Department Performance</h2>
        <select
          className="mb-6 p-2 border border-gray-300 rounded-md w-full max-w-xs"
          value={selectedDepartment}
          onChange={handleDepartmentChange}
        >
          <option value="">Select Department</option>
          {filteredDepartments?.map((department) => (
            <option key={department.department} value={department.department}>
              {department.department}
            </option>
          ))}
        </select>
      </div>

      {selectedDeptData ? (
        processedKpis.length > 0 ? (
          <div style={{ width: "100%", height: "50vh" }}>
            <Bar data={{ labels: processedKpis.map((kpi) => kpi.name), datasets }} options={options} />
          </div>
        ) : (
          <p className="text-gray-600">No KPI data available for the selected department and KPI filter.</p>
        )
      ) : (
        <p className="text-gray-600">Please select a department to view performance data.</p>
      )}
    </div>
  )
}

