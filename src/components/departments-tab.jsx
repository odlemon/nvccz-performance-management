"use client"

import { Building2, Plus, Edit, Trash2, Search, AlertCircle } from "lucide-react"
import PaginationControls from "./pagination-controls"

const DepartmentsTab = ({
  activeTab,
  paginatedData,
  permissions,
  handleAddDepartment,
  handleEditDepartment,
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
  filteredDepartments,
}) => {
  return (
    <div className={`${activeTab === "departments" ? "block" : "hidden"}`}>
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="flex flex-wrap justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-green-600 dark:text-green-400" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Departments</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Manage departments for this branch</p>
            </div>
          </div>
          <div className="mt-2 sm:mt-0">
            {permissions.includes("can create departments") && (
              <button
                onClick={handleAddDepartment}
                className="inline-flex items-center justify-center px-4 py-2 text-sm bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors shadow-sm font-medium"
              >
                <Plus className="h-4 w-4 mr-2" />
                <span>Add Department</span>
              </button>
            )}
          </div>
        </div>

        {permissions.includes("can view departments") ? (
          <>
            {filteredDepartments.length > 0 ? (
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
                          Description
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
                      {paginatedData.map((dept) => (
                        <tr
                          key={dept._id}
                          className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors group"
                        >
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900 dark:text-white">{dept.name}</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-500 dark:text-gray-400 truncate max-w-[200px]">
                              {dept.description || "No description"}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex justify-end items-center space-x-1 sm:opacity-0 sm:group-hover:opacity-100 opacity-100 transition-opacity">
                              <div className="relative">
                                <button
                                  onClick={() => handleEditDepartment(dept)}
                                  onMouseEnter={() => showTooltip(`edit-dept-${dept._id}`)}
                                  onMouseLeave={hideTooltip}
                                  className="p-2 text-gray-500 hover:text-green-600 dark:text-gray-400 dark:hover:text-green-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                >
                                  <Edit className="h-4 w-4" />
                                </button>
                                {activeTooltip === `edit-dept-${dept._id}` && (
                                  <div className="absolute bottom-full mb-2 right-0 z-10 bg-gray-900 text-white text-xs rounded py-1 px-2 whitespace-nowrap shadow-lg">
                                    Edit Department
                                  </div>
                                )}
                              </div>
                              <div className="relative">
                                <button
                                  onClick={() => deleteClick(dept._id, "department")}
                                  onMouseEnter={() => showTooltip(`delete-dept-${dept._id}`)}
                                  onMouseLeave={hideTooltip}
                                  className="p-2 text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                                {activeTooltip === `delete-dept-${dept._id}` && (
                                  <div className="absolute bottom-full mb-2 right-0 z-10 bg-gray-900 text-white text-xs rounded py-1 px-2 whitespace-nowrap shadow-lg">
                                    Delete Department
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
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white">No Matching Departments</h3>
                    <p className="text-gray-500 dark:text-gray-400 mt-1 mb-4 max-w-md">
                      No departments match your search term "{searchTerm}".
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
                    <Building2 className="h-12 w-12 text-gray-300 dark:text-gray-600 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white">No Departments</h3>
                    <p className="text-gray-500 dark:text-gray-400 mt-1 mb-4 max-w-md">
                      There are no departments for this branch yet.
                    </p>
                    {permissions.includes("can create departments") && (
                      <button
                        onClick={handleAddDepartment}
                        className="inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors shadow-sm"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Add Department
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
            <p className="text-gray-500 dark:text-gray-400 mt-1 max-w-md">
              You don't have permission to view departments.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default DepartmentsTab
