"use client"

import { useState } from "react"
import { FaBuilding, FaChevronUp, FaChevronDown } from "react-icons/fa"

// Add custom CSS for animations
const fadeInAnimation = `
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(-10px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .animate-fadeIn {
    animation: fadeIn 0.3s ease-out forwards;
  }
`

const BranchPerformance = ({ branchPerformanceData, isLoading, selectedTarget, revenueName }) => {
  const [expandedBranch, setExpandedBranch] = useState(null)

  // Format currency values with commas as thousand separators
  const formatCurrency = (value) => {
    return value.toLocaleString()
  }

  // Toggle branch details expansion
  const toggleBranchExpansion = (branchName) => {
    if (expandedBranch === branchName) {
      setExpandedBranch(null)
    } else {
      setExpandedBranch(branchName)
    }
  }

  // Always sort branches by performance (highest first)
  const sortedBranches = [...(branchPerformanceData || [])].sort((a, b) => b.performanceValue - a.performanceValue)

  return (
    <div className="bg-gradient-to-br from-white to-gray-50 p-5 rounded-xl shadow-sm border border-gray-100">
      <style>{fadeInAnimation}</style>
      <div className="flex items-center mb-4">
        <div className="w-1 h-6 bg-gradient-to-b from-green-500 to-green-300 rounded-full mr-3"></div>
        <h3 className="text-xl font-bold text-gray-700">Branch Performance</h3>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        {/* Header with sorting options */}
        {!isLoading && branchPerformanceData?.length > 0 && (
          <div className="flex items-center justify-between mb-4 bg-gray-50 p-3 rounded-lg border border-gray-100">
            <div className="text-sm font-medium text-gray-700">
              {branchPerformanceData.length} {branchPerformanceData.length === 1 ? "Branch" : "Branches"} for{" "}
              <span className="text-green-600">{revenueName}</span>
            </div>
          </div>
        )}

        {/* Branch Performance Cards */}
        <div className="space-y-4" style={{ maxHeight: "400px", overflowY: "auto" }}>
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-[300px] bg-gray-50/50 rounded-lg border border-gray-100">
              <div className="w-14 h-14 relative mb-3">
                <div className="absolute top-0 left-0 w-full h-full rounded-full border-4 border-t-green-500 border-r-green-300 border-b-green-200 border-l-green-400 animate-spin"></div>
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full border-4 border-t-transparent border-r-green-400 border-b-green-500 border-l-transparent animate-spin animation-delay-150"></div>
              </div>
              <h3 className="text-base font-medium text-gray-700 mb-1">Loading branch data...</h3>
            </div>
          ) : !branchPerformanceData || branchPerformanceData.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[300px] bg-gray-50 rounded-lg">
              <FaBuilding className="h-12 w-12 text-gray-300 mb-3" />
              <p className="text-gray-500 text-base font-medium">No branch performance data available</p>
              <p className="text-gray-400 text-sm mt-1">Select a target to view branch performance</p>
            </div>
          ) : (
            sortedBranches.map((branch, index) => {
              const percentageAchieved =
                branch.revenueTarget && branch.revenueTarget > 0
                  ? Math.min((branch.revenueAchieved / branch.revenueTarget) * 100, 100)
                  : branch.revenueAchieved > 0
                    ? 100
                    : 0
              const isHighPerformer = percentageAchieved >= 90
              const isLowPerformer = percentageAchieved < 50
              const isExpanded = expandedBranch === branch.name

              // Determine color scheme based on performance
              let colorScheme = {
                bg: "bg-blue-500",
                bgLight: "bg-blue-50",
                border: "border-blue-200",
                text: "text-blue-600",
                progressBg: "bg-blue-100",
                progressFill: "bg-blue-500",
              }

              if (isHighPerformer) {
                colorScheme = {
                  bg: "bg-green-500",
                  bgLight: "bg-green-50",
                  border: "border-green-200",
                  text: "text-green-600",
                  progressBg: "bg-green-100",
                  progressFill: "bg-green-500",
                }
              } else if (isLowPerformer) {
                colorScheme = {
                  bg: "bg-red-500",
                  bgLight: "bg-red-50",
                  border: "border-red-200",
                  text: "text-red-600",
                  progressBg: "bg-red-100",
                  progressFill: "bg-red-500",
                }
              }

              return (
                <div
                  key={branch.name || index}
                  className={`rounded-lg border transition-all duration-200 ${
                    isExpanded ? "shadow-md" : "shadow-sm hover:shadow-md"
                  } ${colorScheme.border}`}
                >
                  {/* Branch Header - Always visible */}
                  <div
                    className={`p-4 ${isExpanded ? colorScheme.bgLight : "bg-white"} rounded-t-lg cursor-pointer`}
                    onClick={() => toggleBranchExpansion(branch.name)}
                  >
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
                      <div className="flex items-center mb-2 sm:mb-0">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center text-white mr-3 ${colorScheme.bg}`}
                        >
                          <FaBuilding size={16} />
                        </div>
                        <div>
                          <h4 className="text-base font-medium text-gray-700">{branch.name}</h4>
                          <p className={`text-sm font-medium ${colorScheme.text}`}>
                            {branch.revenueTarget > 0
                              ? `${Math.min((branch.revenueAchieved / branch.revenueTarget) * 100, 100).toFixed(2)}%`
                              : branch.revenueAchieved > 0
                                ? "100.00%"
                                : "0.00%"}
                            {branch.revenueAchieved > branch.revenueTarget &&
                              branch.revenueTarget > 0 &&
                              " (Target exceeded)"}
                            {branch.revenueTarget === 0 && branch.revenueAchieved > 0 && " (No target)"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center w-full sm:w-auto mt-2 sm:mt-0">
                        <div className="flex-1 sm:flex-none mr-3">
                          <div
                            className={`w-full h-3 rounded-full ${colorScheme.progressBg} overflow-hidden shadow-inner`}
                          >
                            <div
                              className={`h-full rounded-full ${colorScheme.progressFill} shadow-sm`}
                              style={{ width: `${Math.min(percentageAchieved, 100)}%` }}
                            ></div>
                          </div>
                        </div>
                        <div className="flex items-center">
                          <span className="text-sm font-medium text-gray-700 whitespace-nowrap">
                            {formatCurrency(branch.revenueAchieved)} / {formatCurrency(branch.revenueTarget)}
                          </span>
                          <span className={`ml-2 ${colorScheme.text}`}>
                            {isExpanded ? <FaChevronUp size={14} /> : <FaChevronDown size={14} />}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Branch Details - Visible when expanded */}
                  {isExpanded && (
                    <div className="p-4 border-t border-gray-100 animate-fadeIn">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className={`p-4 rounded-lg ${colorScheme.bgLight} border ${colorScheme.border} shadow-sm`}>
                          <h5 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                            <div className={`w-1 h-4 ${colorScheme.bg} rounded-full mr-2`}></div>
                            Target Details
                          </h5>
                          <div className="space-y-3">
                            <div className="flex justify-between items-center p-2 bg-white rounded-md shadow-sm">
                              <span className="text-xs font-medium text-gray-500">Achieved:</span>
                              <span className="text-xs font-semibold text-gray-700">
                                {formatCurrency(branch.revenueAchieved)}
                              </span>
                            </div>
                            <div className="flex justify-between items-center p-2 bg-white rounded-md shadow-sm">
                              <span className="text-xs font-medium text-gray-500">Target:</span>
                              <span className="text-xs font-semibold text-gray-700">
                                {formatCurrency(branch.revenueTarget)}
                              </span>
                            </div>
                            <div className="flex justify-between items-center p-2 bg-white rounded-md shadow-sm">
                              <span className="text-xs font-medium text-gray-500">Gap:</span>
                              <span
                                className={`text-xs font-semibold ${
                                  branch.revenueAchieved >= branch.revenueTarget ? "text-green-600" : "text-red-600"
                                }`}
                              >
                                {branch.revenueAchieved >= branch.revenueTarget
                                  ? `+${formatCurrency(branch.revenueAchieved - branch.revenueTarget)}`
                                  : `-${formatCurrency(branch.revenueTarget - branch.revenueAchieved)}`}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className={`p-4 rounded-lg ${colorScheme.bgLight} border ${colorScheme.border} shadow-sm`}>
                          <h5 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                            <div className={`w-1 h-4 ${colorScheme.bg} rounded-full mr-2`}></div>
                            Performance Analysis
                          </h5>
                          <div className="space-y-3">
                            <div className="flex justify-between items-center p-2 bg-white rounded-md shadow-sm">
                              <span className="text-xs font-medium text-gray-500">Completion:</span>
                              <span
                                className={`text-xs font-semibold ${
                                  percentageAchieved >= 90
                                    ? "text-green-600"
                                    : percentageAchieved >= 50
                                      ? "text-blue-600"
                                      : "text-red-600"
                                }`}
                              >
                                {!isNaN(percentageAchieved) ? percentageAchieved.toFixed(1) : "0.0"}%
                                {branch.revenueAchieved > branch.revenueTarget &&
                                  branch.revenueTarget > 0 &&
                                  " (Target exceeded)"}
                                {branch.revenueTarget === 0 && branch.revenueAchieved > 0 && " (No target set)"}
                              </span>
                            </div>
                            <div className="flex justify-between items-center p-2 bg-white rounded-md shadow-sm">
                              <span className="text-xs font-medium text-gray-500">Status:</span>
                              <span
                                className={`text-xs font-semibold ${
                                  percentageAchieved >= 90
                                    ? "text-green-600"
                                    : percentageAchieved >= 50
                                      ? "text-blue-600"
                                      : "text-red-600"
                                }`}
                              >
                                {branch.revenueTarget === 0 && branch.revenueAchieved > 0
                                  ? "No Target Set"
                                  : percentageAchieved >= 90
                                    ? "Excellent"
                                    : percentageAchieved >= 75
                                      ? "Good"
                                      : percentageAchieved >= 50
                                        ? "Average"
                                        : "Needs Improvement"}
                              </span>
                            </div>
                            <div className="flex justify-between items-center p-2 bg-white rounded-md shadow-sm">
                              <span className="text-xs font-medium text-gray-500">Trend:</span>
                              <span className={`text-xs font-semibold ${colorScheme.text}`}>
                                {branch.revenueTarget === 0 && branch.revenueAchieved > 0
                                  ? "-- N/A --"
                                  : percentageAchieved >= 90
                                    ? "↗ Positive"
                                    : percentageAchieved >= 50
                                      ? "→ Stable"
                                      : "↘ Negative"}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>

        {/* Summary Footer */}
        {!isLoading && branchPerformanceData?.length > 0 && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-100">
            <div className="flex flex-wrap justify-between items-center gap-3">
              <div className="px-3 py-2 bg-green-50 rounded-lg border border-green-100 text-xs font-medium text-green-700">
                <span className="font-bold">
                  {
                    branchPerformanceData.filter((b) => {
                      const percentage = b.revenueTarget > 0 ? (b.revenueAchieved / b.revenueTarget) * 100 : 0
                      return percentage >= 90
                    }).length
                  }
                </span>{" "}
                branches exceeding 90% of target
              </div>
              <div className="px-3 py-2 bg-blue-50 rounded-lg border border-blue-100 text-xs font-medium text-blue-700">
                <span className="font-bold">
                  {
                    branchPerformanceData.filter((b) => {
                      const percentage = b.revenueTarget > 0 ? (b.revenueAchieved / b.revenueTarget) * 100 : 0
                      return percentage >= 50 && percentage < 90
                    }).length
                  }
                </span>{" "}
                branches between 50-90% of target
              </div>
              <div className="px-3 py-2 bg-red-50 rounded-lg border border-red-100 text-xs font-medium text-red-700">
                <span className="font-bold">
                  {
                    branchPerformanceData.filter((b) => {
                      const percentage = b.revenueTarget > 0 ? (b.revenueAchieved / b.revenueTarget) * 100 : 0
                      return percentage < 50
                    }).length
                  }
                </span>{" "}
                branches below 50% of target
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default BranchPerformance
