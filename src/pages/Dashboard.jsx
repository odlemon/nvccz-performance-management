"use client"

import { useEffect, useState, useRef } from "react"
import { Loading } from "../components"
import { useGetDasboardStatsQuery, useGetDepartmentGraphQuery } from "../redux/slices/api/taskApiSlice"
import { useGetBranchesQuery } from "../redux/slices/api/branchApiSlice"
import { useGetAllKPIQuery } from "../redux/slices/api/kpiApiSlice"
import { useSelector } from "react-redux"
import moment from "moment"
import { usePermissions } from "../utils/PermissionsContext"
import styles from "./styles/Dashboard.module.css"
import { useLocation } from "react-router-dom"
import { RevenueMetrics } from "./components/revenue-metrics"
import { DepartmentPerformance } from "./components/department-performance"
import { Chart } from "./components/chart"
import { UserTable } from "./components/user-table"
import { TaskTable } from "./components/task-table"
import { StatsCard } from "./components/stats-card"
import { ReportGenerator } from "./components/report-generator"

const Dashboard = () => {
  const { data, isLoading, error, refetch } = useGetDasboardStatsQuery()
  const { user } = useSelector((state) => state.auth)
  const [selectedDepartment, setSelectedDepartment] = useState(null)
  const [selectedKpi, setSelectedKpi] = useState(null)
  const { permissions } = usePermissions()
  const [selectedBranch, setSelectedBranch] = useState("")
  const { data: graphData } = useGetDepartmentGraphQuery()
  const { data: branchData = [] } = useGetBranchesQuery()
  const { data: kpiData = [] } = useGetAllKPIQuery()
  const [animateStats, setAnimateStats] = useState(false)
  const [hoveredCard, setHoveredCard] = useState(null)
  const [chartDataForReport, setChartDataForReport] = useState(null)

  useEffect(() => {
    if (data) {
      const totals = data.tasks || {}
    }
  }, [data])

  useEffect(() => {
    if (branchData.length > 0) {
      const defaultBranch = branchData[0]._id // Select the first branch by default
      setSelectedBranch(defaultBranch)
    }
  }, [branchData])

  useEffect(() => {
    if (data?.departmentPerformance) {
      const departments = Object.keys(data.departmentPerformance)
      if (departments.length > 0) {
        setSelectedDepartment(departments[0])
      }
    }
  }, [data])

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" })
  }, [])

  // Trigger animation when branch changes or data loads
  useEffect(() => {
    setAnimateStats(true)
    const timer = setTimeout(() => setAnimateStats(false), 500)
    return () => clearTimeout(timer)
  }, [selectedBranch, data])

  const location = useLocation()

  const [hasReloaded, setHasReloaded] = useState(false)
  const prevPathnameRef = useRef("")
  const reloadTimeoutRef = useRef(null)

  useEffect(() => {
    const currentPathname = location.pathname

    // Check if we've navigated to the dashboard from a different page
    if (prevPathnameRef.current !== currentPathname && currentPathname === "/dashboard" && !hasReloaded) {

      // Set a flag to prevent multiple reloads
      if (!sessionStorage.getItem("dashboardReloading")) {
        sessionStorage.setItem("dashboardReloading", "true")

        // Create an overlay to prevent user from seeing the reload
        const overlay = document.createElement("div")
        overlay.style.position = "fixed"
        overlay.style.top = "0"
        overlay.style.left = "0"
        overlay.style.width = "100%"
        overlay.style.height = "100%"
        overlay.style.backgroundColor = "white"
        overlay.style.opacity = "0"
        overlay.style.zIndex = "9999"
        overlay.style.transition = "opacity 0.2s ease-in-out"
        document.body.appendChild(overlay)

        // Make overlay visible for a smoother transition
        requestAnimationFrame(() => {
          overlay.style.opacity = "1"

          // Wait for opacity transition to complete
          setTimeout(() => {
            // Save scroll position
            const scrollPosition = {
              x: window.scrollX,
              y: window.scrollY,
            }
            sessionStorage.setItem("dashboardScrollPosition", JSON.stringify(scrollPosition))

            window.location.reload()

            // The flag will be cleared when the page reloads
            setHasReloaded(true)
          }, 200)
        })

        // If for some reason the reload doesn't happen, remove the overlay after a timeout
        reloadTimeoutRef.current = setTimeout(() => {
          if (document.body.contains(overlay)) {
            document.body.removeChild(overlay)
          }
        }, 3000)
      }
    }

    // Store the current pathname in ref for the next render
    prevPathnameRef.current = currentPathname

    // Check if we need to restore scroll position after reload
    const savedScrollPosition = sessionStorage.getItem("dashboardScrollPosition")
    if (savedScrollPosition) {
      try {
        const position = JSON.parse(savedScrollPosition)
        window.scrollTo(position.x, position.y)
        sessionStorage.removeItem("dashboardScrollPosition")
      } catch (e) {
        console.error("Error restoring scroll position:", e)
      }
    }

    // Clean up function
    return () => {
      if (reloadTimeoutRef.current) {
        clearTimeout(reloadTimeoutRef.current)
      }
    }
  }, [location.pathname, hasReloaded])

  const totals = data?.tasks?.byBranch || {}
  const totalTasks = Object.values(totals).reduce((acc, branch) => acc + branch.total, 0)
  const completedTasks = Object.values(totals).reduce((acc, branch) => acc + (branch.stages.completed || 0), 0)
  const overdueTasks = Object.values(totals).reduce((acc, branch) => acc + (branch.stages.overdue || 0), 0)

  const progressPercentage = totalTasks > 0 ? (completedTasks / totalTasks) * 100 - (overdueTasks / totalTasks) * 50 : 0

  if (isLoading) {
    return (
      <div className="py-10">
        <Loading />
      </div>
    )
  }

  // Enhanced stats with additional styling properties
  const stats = [
    {
      _id: "1",
      label: "TOTAL OBJECTIVES",
      total: totals[selectedBranch]?.total || 0,
      icon: "FaNewspaper",
      bg: "bg-[#1d4ed8]",
      gradient: "from-blue-600 to-blue-500",
      lightGradient: "from-blue-50 to-blue-100",
      textColor: "text-blue-700",
      iconBg: "bg-blue-100",
      borderColor: "border-blue-200",
      shadowColor: "shadow-blue-100",
      description: "All objectives across departments",
    },
    {
      _id: "2",
      label: "COMPLETED OBJECTIVES",
      total: totals[selectedBranch]?.stages.completed || 0,
      icon: "MdAdminPanelSettings",
      bg: "bg-[#0f766e]",
      gradient: "from-teal-600 to-teal-500",
      lightGradient: "from-teal-50 to-teal-100",
      textColor: "text-teal-700",
      iconBg: "bg-teal-100",
      borderColor: "border-teal-200",
      shadowColor: "shadow-teal-100",
      description: "Successfully completed objectives",
    },
    {
      _id: "3",
      label: "OBJECTIVES IN PROGRESS",
      total: totals[selectedBranch]?.stages["in progress"] || 0,
      icon: "LuClipboardEdit",
      bg: "bg-[#f59e0b]",
      gradient: "from-amber-600 to-amber-500",
      lightGradient: "from-amber-50 to-amber-100",
      textColor: "text-amber-700",
      iconBg: "bg-amber-100",
      borderColor: "border-amber-200",
      shadowColor: "shadow-amber-100",
      description: "Currently active objectives",
    },
    {
      _id: "4",
      label: "TO DOS",
      total: totals[selectedBranch]?.stages.todo || 0,
      icon: "FaArrowsToDot",
      bg: "bg-[#be185d]",
      gradient: "from-pink-600 to-pink-500",
      lightGradient: "from-pink-50 to-pink-100",
      textColor: "text-pink-700",
      iconBg: "bg-pink-100",
      borderColor: "border-pink-200",
      shadowColor: "shadow-pink-100",
      description: "Pending objectives to be started",
    },
    {
      _id: "5",
      label: "OVERDUE OBJECTIVES",
      total: totals[selectedBranch]?.stages.overdue || 0,
      icon: "FaExclamationTriangle",
      bg: "bg-[#dc2626]",
      gradient: "from-red-600 to-red-500",
      lightGradient: "from-red-50 to-red-100",
      textColor: "text-red-700",
      iconBg: "bg-red-100",
      borderColor: "border-red-200",
      shadowColor: "shadow-red-100",
      description: "Objectives past their due date",
    },
  ]
  const transformDataForChart = (graphData, selectedKpi, selectedBranch) => {
    if (!graphData || !graphData.assignedKPIs) return null
  
    // Debug logging
    console.log("Selected Branch ID:", selectedBranch)
    console.log("GraphData Structure:", graphData)
    
    if (graphData.assignedKPIs.length > 0 && graphData.assignedKPIs[0].departments.length > 0) {
      console.log("First KPI:", graphData.assignedKPIs[0].name)
      console.log("Complete Department Object:", graphData.assignedKPIs[0].departments[0])
    }
  
    const labels = []
    const data = []
    const targetValues = []
    const fullLabels = [] // Store full labels for tooltips
    const kpiNames = [] // Store KPI names for tooltips
    const kpiIds = [] // Store KPI IDs
    let maxValue = Number.NEGATIVE_INFINITY // Initialize with a very small number
  
    graphData.assignedKPIs.forEach((kpi) => {
      if (!selectedKpi || kpi.id === selectedKpi) {
        kpi.departments.forEach((department) => {
          // Log each complete department object
          console.log(`Department Object for ${department.department}:`, department)
          
          // We'll keep the condition flexible until we identify the correct field
          if (!selectedBranch || 
              department.branchId === selectedBranch || 
              department.branch === selectedBranch ||
              department._branchId === selectedBranch ||
              department.branch_id === selectedBranch) {
            const departmentName = department.department
            const metricValue =
              kpi.type === "Percentage"
                ? department.metrics.percentValueAchieved
                : department.metrics.monetaryValueAchieved
            const targetValue =
              kpi.type === "Percentage" ? department.metrics.percentValue : department.metrics.monetaryValue
  
            if (metricValue != null && !isNaN(metricValue)) {
              // Only show department name in the label
              labels.push(departmentName)
  
              // Store full information for tooltips
              fullLabels.push(`${departmentName} department - ${kpi.name}`)
              kpiNames.push(kpi.name)
              kpiIds.push(kpi.id)
  
              data.push(metricValue)
              targetValues.push(targetValue)
  
              if (metricValue > maxValue) {
                maxValue = metricValue
              }
              if (targetValue != null && !isNaN(targetValue) && targetValue > maxValue) {
                maxValue = targetValue
              }
            }
          }
        })
      }
    })
  
    return {
      labels: labels,
      fullLabels: fullLabels, // Add full labels for tooltips
      kpiNames: kpiNames, // Add KPI names for tooltips
      kpiIds: kpiIds, // Add KPI IDs
      datasets: [
        {
          label: "Department Performance Per KPI",
          data: data,
          backgroundColor: "rgba(75, 192, 192, 0.6)",
        },
      ],
      targetValues: targetValues,
      maxY: maxValue,
    }
  }

  const chartData = transformDataForChart(graphData, selectedKpi, selectedBranch)

  const selectedBranchName = branchData.find((branch) => branch._id === selectedBranch)?.name || "All Branches"

  // Function to receive chart data from the Chart component
  const handleChartDataReady = (data) => {
    setChartDataForReport(data)
  }

  return (
    <div className="py-6">
      <div className="flex items-center justify-between mb-4">
        <p className="text-3xl font-semibold text-gray-600">
          Good {moment().hour() < 12 ? "morning" : moment().hour() < 18 ? "afternoon" : "evening"},{" "}
          <span id="name" className="text-gray-900">
            {user?.name}
          </span>
        </p>
        {permissions.includes("can view dashboard") && (
          <ReportGenerator
            data={data}
            selectedBranch={selectedBranch}
            branchName={selectedBranchName}
            chartData={chartDataForReport}
            selectedKpi={selectedKpi}
            kpiData={kpiData}
          />
        )}
      </div>

      {/* Enhanced Branch Overview Section */}
      <div className="w-full bg-white p-6 shadow-md rounded-xl mt-5 relative border border-gray-100">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          {permissions.includes("can view dashboard") && (
            <h4 className="text-xl text-gray-700 font-bold flex items-center">
              <span className="inline-block w-2 h-6 bg-green-500 rounded-full mr-2"></span>
              Branch Overview
            </h4>
          )}

          <div className="relative w-full sm:w-64">
            <select
              className={`
                w-full appearance-none bg-gray-50 border border-gray-200 text-gray-700 
                py-2.5 px-4 pr-8 rounded-lg focus:outline-none focus:ring-2 
                focus:ring-green-500 focus:border-transparent transition-all duration-200
                ${styles.select}
              `}
              onChange={(e) => setSelectedBranch(e.target.value)}
              value={selectedBranch}
            >
              <option value="">Select Branch</option>
              {branchData.map((branch) => (
                <option key={branch._id} value={branch._id}>
                  {branch.name}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Enhanced Stats Cards */}
        <div className="grid w-full gap-5 md:grid-cols-2 lg:grid-cols-5">
          {stats?.map((stat) => (
            <StatsCard
              key={stat._id}
              stat={stat}
              hoveredCard={hoveredCard}
              setHoveredCard={setHoveredCard}
              animateStats={animateStats}
            />
          ))}
        </div>

        {/* Enhanced Progress Bar */}
        <div className="mt-6 pt-4 border-t border-gray-100">
          <div className="flex justify-between items-center mb-2">
            <p className="text-sm font-medium text-gray-600">Overall Progress</p>
            <p className={`text-sm font-bold ${progressPercentage >= 0 ? "text-green-600" : "text-red-500"}`}>
              {Math.round(progressPercentage)}%
            </p>
          </div>

          {/* Enhanced progress bar with glass effect and gradient */}
          <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden backdrop-blur-sm p-0.5 border border-gray-200">
            <div
              className={`h-full rounded-full ${
                progressPercentage >= 70
                  ? "bg-gradient-to-r from-green-500 to-green-400"
                  : progressPercentage >= 40
                    ? "bg-gradient-to-r from-amber-500 to-amber-400"
                    : progressPercentage >= 0
                      ? "bg-gradient-to-r from-orange-500 to-orange-400"
                      : "bg-gradient-to-r from-red-500 to-red-400"
              }`}
              style={{
                width: `${Math.max(0, Math.min(100, Math.abs(progressPercentage)))}%`,
                transition: "width 0.8s ease-out",
                boxShadow: "inset 0 2px 4px rgba(0,0,0,0.1)",
              }}
            />
          </div>
        </div>
      </div>

      {/* Metrics Card */}
      <RevenueMetrics
        overallMonetaryTotals={data?.overallMonetaryTotals}
        overallPercentageTotals={data?.overallPercentageTotals}
        kpis={kpiData}
        kpiSummary={data?.kpiSummary}
        onKpiChange={setSelectedKpi}
        selectedBranch={selectedBranch}
        setSelectedBranch={setSelectedBranch}
      />

      {/* Chart Section */}
      {chartData && (
        <Chart
          data={chartData}
          branchData={branchData}
          selectedBranch={selectedBranch}
          selectedKpi={selectedKpi}
          onChartDataReady={handleChartDataReady}
        />
      )}

      <div className="mt-8">
        {data?.departmentPerformance && (
          <DepartmentPerformance
            onDepartmentChange={setSelectedDepartment}
            selectedBranch={selectedBranch}
            selectedKpi={selectedKpi}
          />
        )}
      </div>

      {/* Tasks and Users Section */}
      <div className="w-full flex flex-col md:flex-row gap-4 2xl:gap-10 py-8">
        {/* RECENT TASKS */}
        {data && <TaskTable tasks={data?.last10Task} selectedDepartment={selectedDepartment} />}
        {/* RECENT USERS */}
        {data && user?.isAdmin && <UserTable users={data?.users} selectedDepartment={selectedDepartment} />}
      </div>
    </div>
  )
}

export default Dashboard
