"use client"

import { useState, useEffect } from "react"
import { usePermissions } from "../utils/PermissionsContext"
import styles from "./styles/Dashboard.module.css"

export const RevenueMetrics = ({
  overallMonetaryTotals,
  overallPercentageTotals,
  branches,
  kpis,
  kpiSummary,
  onKpiChange,
  selectedBranch,
  setSelectedBranch,
}) => {
  const [selectedKpi, setSelectedKpi] = useState("")
  const [filteredKpis, setFilteredKpis] = useState([])
  const [displayData, setDisplayData] = useState({
    monetary: overallMonetaryTotals || {},
    percentage: overallPercentageTotals || {},
  })

  const { permissions } = usePermissions()

  // Set the default branch and KPI when the component mounts
  useEffect(() => {
    if (selectedBranch) {
      // Filter KPIs for the selected branch
      const filtered = kpis.filter((kpi) => kpi.branch === selectedBranch)
      setFilteredKpis(filtered)

      // Select the first KPI of the new branch
      if (filtered.length > 0) {
        const firstKpi = filtered[0]._id
        setSelectedKpi(firstKpi)
        onKpiChange(firstKpi) // Notify parent component of the selected KPI
      } else {
        setSelectedKpi("") // Reset KPI if no KPIs are available for the selected branch
      }
    }
  }, [selectedBranch, kpis, onKpiChange])

  // Handle branch change
  const handleBranchChange = (branchId) => {
    setSelectedBranch(branchId)
    setSelectedKpi("")
    setDisplayData({
      monetary: overallMonetaryTotals,
      percentage: overallPercentageTotals,
    })

    // Filter KPIs for the selected branch
    const filtered = kpis.filter((kpi) => kpi.branch === branchId)
    setFilteredKpis(filtered)

    // Select the first KPI of the new branch
    if (filtered.length > 0) {
      const firstKpi = filtered[0]._id
      setSelectedKpi(firstKpi)
      onKpiChange(firstKpi)
    }
  }

  // Handle KPI change
  const handleKpiChange = (kpiId) => {
    setSelectedKpi(kpiId)
    onKpiChange(kpiId)
  }

  // Update display data based on selected KPI
  useEffect(() => {
    if (selectedKpi && kpiSummary[selectedKpi]) {
      const kpiData = kpiSummary[selectedKpi]
      setDisplayData({
        monetary: {
          totalMonetaryValue: kpiData.totalMonetaryValue,
          completedMonetaryValue: kpiData.completedMonetaryValue,
          revenueTarget: kpiData.revenueTarget,
          revenueAchieved: kpiData.revenueAchieved,
        },
        percentage: {
          totalPercentageValue: kpiData.totalPercentageValue,
          completedPercentageValue: kpiData.completedPercentageValue,
          percentageRevenueTarget: kpiData.percentageRevenueTarget,
          percentageRevenueAchieved: kpiData.percentageRevenueAchieved,
        },
      })
    } else if (selectedKpi && !kpiSummary[selectedKpi]) {
      setDisplayData({
        monetary: {
          totalMonetaryValue: 0,
          completedMonetaryValue: 0,
          revenueTarget: 0,
          revenueAchieved: 0,
        },
        percentage: {
          totalPercentageValue: 0,
          completedPercentageValue: 0,
          percentageRevenueTarget: 0,
          percentageRevenueAchieved: 0,
        },
      })
    } else {
      setDisplayData({
        monetary: overallMonetaryTotals,
        percentage: overallPercentageTotals,
      })
    }
  }, [selectedKpi, kpiSummary, overallMonetaryTotals, overallPercentageTotals])

  if (!permissions.includes("can view dashboard")) {
    return <div className="py-10 text-center"></div>
  }

  return (
    <div className="w-full bg-white p-4 rounded shadow-sm mt-5 relative">
      <div className={`${styles.container} absolute top-4 right-4 flex gap-4`}>
        <select
          className={`${styles.select} p-2 border border-gray-300 rounded`}
          onChange={(e) => handleKpiChange(e.target.value)}
          value={selectedKpi}
          disabled={!selectedBranch}
        >
          <option value="">Select KPI</option>
          {filteredKpis.map((kpi) => (
            <option key={kpi._id} value={kpi._id}>
              {kpi.name}
            </option>
          ))}
        </select>
      </div>
      <h4 className="text-xl text-gray-500 font-bold mb-4">Branch Metrics</h4>
      <div id="revenue-metrics" className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Monetary Metrics Card */}
        <div className="bg-white p-6 shadow-md rounded-md">
          <h5 className="text-lg font-semibold text-gray-700 mb-4">Metrics</h5>
          <div className="space-y-2">
            {displayData && displayData.monetary ? (
              <>
                <p className="text-gray-600">
                  Total Value of Objectives:{" "}
                  <span className="font-bold">{displayData.monetary.totalMonetaryValue.toFixed(2)}</span>
                </p>
                <p className="text-gray-600">
                  Value of Completed Objectives:{" "}
                  <span className="font-bold">{displayData.monetary.completedMonetaryValue.toFixed(2)}</span>
                </p>
                <p className="text-gray-600">
                  Revenue Target: <span className="font-bold">{displayData.monetary.revenueTarget.toFixed(2)}</span>
                </p>
              </>
            ) : (
              <p className="text-gray-600">Loading data...</p>
            )}
          </div>
        </div>

        {/* Percentage Metrics Card */}
        <div className="bg-white p-6 shadow-md rounded-md">
          <h5 className="text-lg font-semibold text-gray-700 mb-4">Percentage</h5>
          <div className="space-y-2">
            {displayData && displayData.percentage ? (
              <>
                <p className="text-gray-600">
                  Target Value of Objectives:{" "}
                  <span className="font-bold">{displayData.percentage.totalPercentageValue.toFixed(2)}%</span>
                </p>
                <p className="text-gray-600">
                  Highest Value Collected:{" "}
                  <span className="font-bold">{(displayData.percentage.completedPercentageValue + 0).toFixed(2)}%</span>
                </p>
                <p className="text-gray-600">
                  Lowest Value Collected:{" "}
                  <span className="font-bold">{displayData.percentage.completedPercentageValue.toFixed(2)}%</span>
                </p>
              </>
            ) : (
              <p className="text-gray-600">Loading data...</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

