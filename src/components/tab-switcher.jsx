"use client"

import { Building2, Users, BarChart3 } from "lucide-react"

const TabSwitcher = ({ activeTab, handleTabChange, filteredDepartments, filteredRoles, filteredKPIs }) => {
  return (
    <div className="px-6 pt-4">
      <div className="relative bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-1.5 overflow-hidden">
        {/* Animated Background Indicator */}
        <div
          className="absolute h-[calc(100%-0.75rem)] top-1.5 transition-all duration-300 ease-out rounded-md bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/30 dark:to-green-800/20 shadow-sm"
          style={{
            width: `${100 / 3}%`,
            left: activeTab === "departments" ? "0%" : activeTab === "roles" ? "33.333%" : "66.666%",
          }}
        />

        <div className="flex relative z-10">
          <button
            onClick={() => handleTabChange("departments")}
            className={`flex items-center justify-center gap-1 sm:gap-2 flex-1 px-2 sm:px-4 py-3 text-sm font-medium rounded-md transition-all duration-200 ${
              activeTab === "departments"
                ? "text-green-700 dark:text-green-300 transform scale-105"
                : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100"
            }`}
          >
            <div
              className={`p-1.5 rounded-full ${activeTab === "departments" ? "bg-green-100 dark:bg-green-800/40" : ""}`}
            >
              <Building2
                className={`h-4 w-4 ${activeTab === "departments" ? "text-green-600 dark:text-green-400" : ""}`}
              />
            </div>
            <span className="hidden sm:inline">Departments</span>
            <span
              className={`ml-1.5 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                activeTab === "departments"
                  ? "bg-green-200 dark:bg-green-700 text-green-800 dark:text-green-200"
                  : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300"
              }`}
            >
              {filteredDepartments.length}
            </span>
          </button>

          <button
            onClick={() => handleTabChange("roles")}
            className={`flex items-center justify-center gap-1 sm:gap-2 flex-1 px-2 sm:px-4 py-3 text-sm font-medium rounded-md transition-all duration-200 ${
              activeTab === "roles"
                ? "text-green-700 dark:text-green-300 transform scale-105"
                : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100"
            }`}
          >
            <div className={`p-1.5 rounded-full ${activeTab === "roles" ? "bg-green-100 dark:bg-green-800/40" : ""}`}>
              <Users className={`h-4 w-4 ${activeTab === "roles" ? "text-green-600 dark:text-green-400" : ""}`} />
            </div>
            <span className="hidden sm:inline">Roles</span>
            <span
              className={`ml-1.5 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                activeTab === "roles"
                  ? "bg-green-200 dark:bg-green-700 text-green-800 dark:text-green-200"
                  : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300"
              }`}
            >
              {filteredRoles.length}
            </span>
          </button>

          <button
            onClick={() => handleTabChange("kpis")}
            className={`flex items-center justify-center gap-1 sm:gap-2 flex-1 px-2 sm:px-4 py-3 text-sm font-medium rounded-md transition-all duration-200 ${
              activeTab === "kpis"
                ? "text-green-700 dark:text-green-300 transform scale-105"
                : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100"
            }`}
          >
            <div className={`p-1.5 rounded-full ${activeTab === "kpis" ? "bg-green-100 dark:bg-green-800/40" : ""}`}>
              <BarChart3 className={`h-4 w-4 ${activeTab === "kpis" ? "text-green-600 dark:text-green-400" : ""}`} />
            </div>
            <span className="hidden sm:inline">KPIs</span>
            <span
              className={`ml-1.5 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                activeTab === "kpis"
                  ? "bg-green-200 dark:bg-green-700 text-green-800 dark:text-green-200"
                  : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300"
              }`}
            >
              {filteredKPIs.length}
            </span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default TabSwitcher
