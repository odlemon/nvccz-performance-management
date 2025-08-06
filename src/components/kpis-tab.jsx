"use client"

import { BarChart3, Plus, Copy, Edit, Trash2, Search, AlertCircle } from "lucide-react"
import PaginationControls from "./pagination-controls"

const KPIsTab = ({
  activeTab,
  paginatedData,
  permissions,
  handleAddKPI,
  handleEditKPI,
  handleDuplicateKPI,
  deleteClick,
  showTooltip,
  hideTooltip,
  activeTooltip,
  searchTerm,
  setSearchTerm,
  currentPage,
  setCurrentPage,
  totalPages,
  itemsPerPage,
  setItemsPerPage,
  totalItems,
  filteredKPIs,
}) => {
  const categoryColors = {
    Currency:
      "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800/50",
    Weight:
      "bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/30 dark:text-purple-300 dark:border-purple-800/50",
    Distance:
      "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800/50",
    Percentage:
      "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800/50",
    Count:
      "bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-800/50",
    Time: "bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-900/30 dark:text-rose-300 dark:border-rose-800/50",
    Other: "bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-900/30 dark:text-gray-300 dark:border-gray-800/50",
  }

  return (
    <div className={`${activeTab === "kpis" ? "block" : "hidden"}`}>
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="flex flex-wrap justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-green-600 dark:text-green-400" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Key Performance Indicators</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Manage KPIs for this branch</p>
            </div>
          </div>
          <div className="mt-2 sm:mt-0">
            {permissions.includes("can create KPIs") && (
              <button
                onClick={handleAddKPI}
                className="inline-flex items-center justify-center px-4 py-2 text-sm bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors shadow-sm font-medium"
              >
                <Plus className="h-4 w-4 mr-2" />
                <span>Add KPI</span>
              </button>
            )}
          </div>
        </div>

        {permissions.includes("can view KPIs") ? (
          <>
            {filteredKPIs.length > 0 ? (
              <>
                <div className="overflow-x-auto max-h-[60vh] overflow-y-auto">
                  <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-800/50 sticky top-0 z-10">
                      <tr>
                        <th
                          scope="col"
                          className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                        >
                          Name
                        </th>
                        <th
                          scope="col"
                          className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                        >
                          Type
                        </th>
                        <th
                          scope="col"
                          className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                        >
                          Unit Of Measure
                        </th>
                        <th
                          scope="col"
                          className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                        >
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                      {paginatedData.map((kpi) => (
                        <tr
                          key={kpi._id}
                          className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors group"
                        >
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900 dark:text-white">{kpi.name}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-2.5 py-1 inline-flex text-xs leading-5 font-medium rounded-md bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-800 capitalize">
                              {kpi.type || "N/A"}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              {kpi.hasUnit && (
                                <span
                                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${
                                    categoryColors[kpi.unitCategory] || categoryColors.Other
                                  }`}
                                >
                                  {kpi.unitCategory}
                                </span>
                              )}
                              <div className="text-sm text-gray-900 dark:text-white">
                                {kpi.hasUnit ? (
                                  <div className="flex flex-col">
                                    <span className="text-xs text-gray-500 dark:text-gray-400">{kpi.unitCategory}</span>
                                    <span className="font-medium">
                                      {kpi.unitPosition === "prefix"
                                        ? `${kpi.unitSymbol} (${kpi.unit})`
                                        : `${kpi.unit} (${kpi.unitSymbol})`}
                                    </span>
                                  </div>
                                ) : (
                                  "No unit"
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex justify-end items-center space-x-1 sm:opacity-0 sm:group-hover:opacity-100 opacity-100 transition-opacity">
                              <div className="relative">
                                <button
                                  onClick={() => handleDuplicateKPI(kpi)}
                                  onMouseEnter={() => showTooltip(`duplicate-kpi-${kpi._id}`)}
                                  onMouseLeave={hideTooltip}
                                  className="p-2 text-gray-500 hover:text-green-600 dark:text-gray-400 dark:hover:text-green-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                >
                                  <Copy className="h-4 w-4" />
                                </button>
                                {activeTooltip === `duplicate-kpi-${kpi._id}` && (
                                  <div className="absolute bottom-full mb-2 right-0 z-10 bg-gray-900 text-white text-xs rounded py-1 px-2 whitespace-nowrap shadow-lg">
                                    Duplicate KPI
                                  </div>
                                )}
                              </div>
                              <div className="relative">
                                <button
                                  onClick={() => handleEditKPI(kpi)}
                                  onMouseEnter={() => showTooltip(`edit-kpi-${kpi._id}`)}
                                  onMouseLeave={hideTooltip}
                                  className="p-2 text-gray-500 hover:text-green-600 dark:text-gray-400 dark:hover:text-green-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                >
                                  <Edit className="h-4 w-4" />
                                </button>
                                {activeTooltip === `edit-kpi-${kpi._id}` && (
                                  <div className="absolute bottom-full mb-2 right-0 z-10 bg-gray-900 text-white text-xs rounded py-1 px-2 whitespace-nowrap shadow-lg">
                                    Edit KPI
                                  </div>
                                )}
                              </div>
                              <div className="relative">
                                <button
                                  onClick={() => deleteClick(kpi._id, "kpi")}
                                  onMouseEnter={() => showTooltip(`delete-kpi-${kpi._id}`)}
                                  onMouseLeave={hideTooltip}
                                  className="p-2 text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                                {activeTooltip === `delete-kpi-${kpi._id}` && (
                                  <div className="absolute bottom-full mb-2 right-0 z-10 bg-gray-900 text-white text-xs rounded py-1 px-2 whitespace-nowrap shadow-lg">
                                    Delete KPI
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Controls */}
                <div className="sticky bottom-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
                  {totalItems > 0 && (
                    <PaginationControls
                      currentPage={currentPage}
                      setCurrentPage={setCurrentPage}
                      totalPages={totalPages}
                      itemsPerPage={itemsPerPage}
                      setItemsPerPage={setItemsPerPage}
                      totalItems={totalItems}
                    />
                  )}
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
                {searchTerm ? (
                  <>
                    <Search className="h-12 w-12 text-gray-300 dark:text-gray-600 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white">No Matching KPIs</h3>
                    <p className="text-gray-500 dark:text-gray-400 mt-1 mb-4 max-w-md">
                      No KPIs match your search term "{searchTerm}".
                    </p>
                    <button
                      onClick={() => setSearchTerm("")}
                      className="inline-flex items-center px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-lg transition-colors shadow-sm"
                    >
                      Clear Search
                    </button>
                  </>
                ) : (
                  <>
                    <BarChart3 className="h-12 w-12 text-gray-300 dark:text-gray-600 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white">No KPIs</h3>
                    <p className="text-gray-500 dark:text-gray-400 mt-1 mb-4 max-w-md">
                      There are no KPIs for this branch yet.
                    </p>
                    {permissions.includes("can create KPIs") && (
                      <button
                        onClick={handleAddKPI}
                        className="inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors shadow-sm"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Add KPI
                      </button>
                    )}
                  </>
                )}
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <div className="h-16 w-16 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center mb-4">
              <AlertCircle className="h-8 w-8 text-gray-400 dark:text-gray-500" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">Access Restricted</h3>
            <p className="text-gray-500 dark:text-gray-400 mt-1 max-w-md">You don't have permission to view KPIs.</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default KPIsTab
