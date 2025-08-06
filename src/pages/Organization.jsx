"use client"

import { useEffect, useState, useRef } from "react"
import { IoMdAdd, IoMdTrash, IoMdSearch, IoMdRefresh } from "react-icons/io"
import { MdOutlineEdit, MdInfo, MdNavigateBefore, MdNavigateNext, MdArrowBack } from "react-icons/md"
import { FaBuilding, FaEllipsisV, FaFileExcel } from "react-icons/fa"
import { toast } from "sonner"
import { Button, Title, AddBranchModal, EditBranchModal, BranchDetail, ConfirmatioDialog } from "../components"
import { useDeleteBranchMutation, useGetBranchesQuery } from "../redux/slices/api/branchApiSlice"
import { useSearchParams } from "react-router-dom"
import { usePermissions } from "../utils/PermissionsContext"
import { BranchExcelReportService } from "./components/reports/BranchExcelReportService"

// Add this after the imports
const animationStyles = `
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(-10px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .animate-fadeIn {
    animation: fadeIn 0.3s ease-out forwards;
  }
  .animation-delay-150 {
    animation-delay: 150ms;
  }
  .animation-delay-300 {
    animation-delay: 300ms;
  }
`

const Organization = () => {
  const [searchParams] = useSearchParams()
  const [searchTerm, setSearchTerm] = useState(searchParams.get("search") || "")
  const [currentPage, setCurrentPage] = useState(1)
  const [branchesPerPage, setBranchesPerPage] = useState(10)
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [activeDropdown, setActiveDropdown] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [confirmDialog, setConfirmDialog] = useState({ open: false, id: null })
  const [performanceData, setPerformanceData] = useState({})

  const { permissions } = usePermissions()
  const {
    data: branches,
    isLoading: isLoadingBranches,
    refetch: refetchBranches,
  } = useGetBranchesQuery({ search: searchTerm })

  const [deleteBranch] = useDeleteBranchMutation()
  const [openAddBranchModal, setOpenAddBranchModal] = useState(false)
  const [selectedBranchId, setSelectedBranchId] = useState(null)
  const [selectedBranch, setSelectedBranch] = useState(null)
  const [openEditBranchModal, setOpenEditBranchModal] = useState(false)
  const dropdownRef = useRef(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (activeDropdown && !event.target.closest(".dropdown-container")) {
        setActiveDropdown(null)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [activeDropdown])

  // Generate sample performance data for branches
  useEffect(() => {
    if (branches && branches.length > 0) {
      const sampleData = {}
      branches.forEach((branch) => {
        sampleData[branch._id] = {
          total: Math.floor(Math.random() * 100) + 20,
          completed: Math.floor(Math.random() * 50) + 10,
          inProgress: Math.floor(Math.random() * 30) + 5,
          pending: Math.floor(Math.random() * 20) + 5,
        }
      })
      setPerformanceData(sampleData)
    }
  }, [branches])

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value)
    setCurrentPage(1)
  }

  const deleteClick = (id) => {
    setConfirmDialog({
      open: true,
      id,
    })
  }

  const confirmDelete = async () => {
    try {
      setIsLoading(true)
      const res = await deleteBranch(confirmDialog.id)
      refetchBranches()
      toast.success(res?.data?.message || "Branch deleted successfully")
      setConfirmDialog({ open: false, id: null })
    } catch (error) {
      console.log("Error during deletion:", error)
      toast.error(error?.data?.message || error.error || "Failed to delete branch")
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddBranch = () => {
    setOpenAddBranchModal(true)
  }

  const handleEditBranch = (branch) => {
    setSelectedBranch(branch)
    setOpenEditBranchModal(true)
  }

  const handleViewBranchDetails = (branchId) => {
    setSelectedBranchId(branchId)
  }

  useEffect(() => {
    refetchBranches()
  }, [openAddBranchModal, openEditBranchModal])

  // Filter branches based on search term
  const filteredBranches = branches
    ? branches.filter((branch) => {
        return (
          branch.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (branch.description && branch.description.toLowerCase().includes(searchTerm.toLowerCase()))
        )
      })
    : []

  // Pagination logic
  const indexOfLastBranch = currentPage * branchesPerPage
  const indexOfFirstBranch = indexOfLastBranch - branchesPerPage
  const currentBranches = filteredBranches.slice(indexOfFirstBranch, indexOfLastBranch)
  const totalPages = Math.ceil(filteredBranches.length / branchesPerPage)
  const paginate = (pageNumber) => setCurrentPage(pageNumber)

  const TableHeader = () => (
    <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
      <tr className="text-gray-700 dark:text-gray-300 text-left">
        <th className="py-3 px-4 font-medium text-sm">Branch Name</th>
        <th className="py-3 px-4 font-medium text-sm">Description</th>
        <th className="py-3 px-4 font-medium text-sm text-right">Actions</th>
      </tr>
    </thead>
  )

  const TableRow = ({ branch, index }) => (
    <tr
      className={`border-b border-gray-100 text-gray-700 dark:text-gray-300 hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors duration-150 ${
        index % 2 === 0 ? "bg-white dark:bg-gray-900" : "bg-gray-50/30 dark:bg-gray-900/30"
      }`}
      onClick={() => handleViewBranchDetails(branch._id)}
      style={{ cursor: "pointer" }}
    >
      <td className="py-3 px-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full text-white flex items-center justify-center text-sm bg-gradient-to-br from-green-500 to-green-600 shadow-sm">
            <FaBuilding />
          </div>
          <div className="font-medium">{branch.name}</div>
        </div>
      </td>
      <td className="py-3 px-4">
        <p className="line-clamp-2 text-sm">{branch.description || "No description provided"}</p>
      </td>
      <td className="py-3 px-4 text-right">
        <div className="relative dropdown-container">
          <button
            onClick={(e) => {
              e.stopPropagation()
              setActiveDropdown(activeDropdown === branch._id ? null : branch._id)
            }}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-150"
          >
            <FaEllipsisV className="text-gray-500" />
          </button>

          {activeDropdown === branch._id && (
            <div className="absolute right-0 mt-1 w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg z-10 border border-gray-200 dark:border-gray-700 animate-fadeIn">
              <div className="py-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleViewBranchDetails(branch._id)
                    setActiveDropdown(null)
                  }}
                  className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <FaBuilding className="mr-2 text-blue-500" />
                  View Details
                </button>
                {permissions.includes("can create branches") && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleEditBranch(branch)
                      setActiveDropdown(null)
                    }}
                    className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <MdOutlineEdit className="mr-2 text-green-500" />
                    Edit Branch
                  </button>
                )}
                {permissions.includes("can delete branches") && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      deleteClick(branch._id)
                      setActiveDropdown(null)
                    }}
                    className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                  >
                    <IoMdTrash className="mr-2" />
                    Delete Branch
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </td>
    </tr>
  )

  const EmptyState = () => (
    <tr>
      <td colSpan="3" className="py-8">
        <div className="flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-3">
            <FaBuilding className="text-gray-400 text-3xl" />
          </div>
          <h3 className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-1">No branches found</h3>
          <p className="text-gray-500 dark:text-gray-400 text-sm max-w-md mb-4">
            {searchTerm
              ? `No branches match your search criteria "${searchTerm}"`
              : "There are no branches in your organization yet"}
          </p>
          {searchTerm ? (
            <button
              onClick={() => setSearchTerm("")}
              className="flex items-center px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors duration-150"
            >
              <IoMdRefresh className="mr-2" />
              Clear search
            </button>
          ) : permissions.includes("can create branches") ? (
            <button
              onClick={handleAddBranch}
              className="flex items-center px-4 py-2 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-md hover:bg-green-200 dark:hover:bg-green-900/50 transition-colors duration-150"
            >
              <IoMdAdd className="mr-2" />
              Add your first branch
            </button>
          ) : null}
        </div>
      </td>
    </tr>
  )

  if (!permissions.includes("can view branches")) {
    return (
      <div className="py-16 text-center">
        <div className="w-16 h-16 bg-yellow-100 dark:bg-yellow-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
          <MdInfo className="text-yellow-500 text-3xl" />
        </div>
        <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">Access Restricted</h2>
        <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
          You do not have permission to view branches. Please contact your administrator for access.
        </p>
      </div>
    )
  }

  if (selectedBranchId) {
    return (
      <div className="w-full md:px-1 px-0 mb-6">
        <div className="flex items-center mb-6">
          <button
            onClick={() => setSelectedBranchId(null)}
            className="flex items-center mr-4 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <MdArrowBack className="text-xl mr-1" />
            <span>Back to Branches</span>
          </button>
          <Title title="Branch Details" />
        </div>
        <BranchDetail branchId={selectedBranchId} onClose={() => setSelectedBranchId(null)} />
      </div>
    )
  }

  return isLoadingBranches || isLoading ? (
    <div className="py-16 flex flex-col items-center justify-center">
      <div className="w-16 h-16 relative mb-3">
        <div className="absolute top-0 left-0 w-full h-full rounded-full border-4 border-t-green-500 border-r-green-300 border-b-green-200 border-l-green-400 animate-spin"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full border-4 border-t-transparent border-r-green-400 border-b-green-500 border-l-transparent animate-spin animation-delay-150"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full border-4 border-t-green-200 border-r-transparent border-b-transparent border-l-green-300 animate-spin animation-delay-300"></div>
      </div>
      <p className="text-gray-600 dark:text-gray-400 font-medium">Loading branches...</p>
    </div>
  ) : (
    <>
      <style>{animationStyles}</style>
      <div className="w-full md:px-1 px-0 mb-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
          <div>
            <Title title="Organization" />
            <p className="text-sm text-gray-500 mt-1">Manage your organization's branches</p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
            {/* Search input */}
            <div className="relative flex-1 sm:flex-none sm:w-64">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <IoMdSearch className="text-gray-400" />
              </div>
              <input
                type="text"
                value={searchTerm}
                onChange={handleSearchChange}
                placeholder="Search branches..."
                className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              )}
            </div>

            {/* Add branch button */}
            {permissions.includes("can create branches") && (
              <Button
                label="Add Branch"
                icon={<IoMdAdd className="text-lg" />}
                className="flex flex-row-reverse gap-1 items-center bg-gradient-to-r from-green-500 to-green-400 hover:from-green-600 hover:to-green-500 text-white rounded-lg py-2 px-4 shadow-sm hover:shadow transition-all duration-200"
                onClick={handleAddBranch}
              />
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
          {/* Table header with stats */}
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-4">
                <div className="bg-green-100 dark:bg-green-900/30 px-3 py-1.5 rounded-lg">
                  <span className="text-sm font-medium text-green-700 dark:text-green-400">
                    {filteredBranches.length} Branches
                  </span>
                </div>
                {searchTerm && (
                  <div className="bg-purple-100 dark:bg-purple-900/30 px-3 py-1.5 rounded-lg flex items-center gap-2">
                    <span className="text-sm font-medium text-purple-700 dark:text-purple-400">
                      Search: {searchTerm}
                    </span>
                    <button
                      onClick={() => setSearchTerm("")}
                      className="text-purple-500 hover:text-purple-700 dark:hover:text-purple-300"
                    >
                      ×
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3">

                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Show</span>
                  <select
                    value={branchesPerPage}
                    onChange={(e) => {
                      setBranchesPerPage(Number(e.target.value))
                      setCurrentPage(1)
                    }}
                    className="px-2 py-1 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-sm"
                  >
                    <option value={5}>5</option>
                    <option value={10}>10</option>
                    <option value={15}>15</option>
                    <option value={20}>20</option>
                    <option value={50}>50</option>
                  </select>
                  <span className="text-sm text-gray-500 dark:text-gray-400">per page</span>
                </div>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <TableHeader />
              <tbody>
                {currentBranches.length > 0 ? (
                  currentBranches.map((branch, index) => <TableRow key={branch._id} branch={branch} index={index} />)
                ) : (
                  <EmptyState />
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination controls */}
          {filteredBranches.length > 0 && (
            <div className="flex flex-col sm:flex-row justify-between items-center px-6 py-4 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 gap-4">
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Showing <span className="font-medium text-gray-700 dark:text-gray-300">{indexOfFirstBranch + 1}</span>{" "}
                to{" "}
                <span className="font-medium text-gray-700 dark:text-gray-300">
                  {Math.min(indexOfLastBranch, filteredBranches.length)}
                </span>{" "}
                of <span className="font-medium text-gray-700 dark:text-gray-300">{filteredBranches.length}</span>{" "}
                branches
              </div>

              <div className="flex items-center">
                <button
                  onClick={() => paginate(1)}
                  disabled={currentPage === 1}
                  className="flex items-center justify-center w-9 h-9 rounded-l-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  <span className="sr-only">First Page</span>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path
                      fillRule="evenodd"
                      d="M15.707 15.707a1 1 0 01-1.414 0l-5-5a1 1 0 010-1.414l5-5a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 010 1.414z"
                      clipRule="evenodd"
                    />
                    <path
                      fillRule="evenodd"
                      d="M7.707 15.707a1 1 0 01-1.414 0l-5-5a1 1 0 010-1.414l5-5a1 1 0 111.414 1.414L3.414 10l4.293 4.293a1 1 0 010 1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>

                <button
                  onClick={() => paginate(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="flex items-center justify-center w-9 h-9 border-t border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  <MdNavigateBefore className="h-5 w-5" />
                </button>

                <div className="flex items-center justify-center min-w-[4rem] h-9 border-t border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium">
                  {currentPage}
                </div>

                <button
                  onClick={() => paginate(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="flex items-center justify-center w-9 h-9 border-t border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  <MdNavigateNext className="h-5 w-5" />
                </button>

                <button
                  onClick={() => paginate(totalPages)}
                  disabled={currentPage === totalPages}
                  className="flex items-center justify-center w-9 h-9 rounded-r-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  <span className="sr-only">Last Page</span>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path
                      fillRule="evenodd"
                      d="M4.293 15.707a1 1 0 001.414 0l5-5a1 1 0 000-1.414l-5-5a1 1 0 00-1.414 1.414L8.586 10 4.293 14.293a1 1 0 000 1.414z"
                      clipRule="evenodd"
                    />
                    <path
                      fillRule="evenodd"
                      d="M12.293 15.707a1 1 0 001.414 0l5-5a1 1 0 000-1.414l-5-5a1 1 0 00-1.414 1.414L16.586 10l-4.293 4.293a1 1 0 000 1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <AddBranchModal open={openAddBranchModal} setOpen={setOpenAddBranchModal} />

      <EditBranchModal
        open={openEditBranchModal}
        setOpen={setOpenEditBranchModal}
        name={selectedBranch?.name}
        description={selectedBranch?.description}
        id={selectedBranch?._id}
        refetch={refetchBranches}
      />

      {/* Confirmation Dialog */}
      <ConfirmatioDialog
        open={confirmDialog.open}
        setOpen={() => setConfirmDialog({ ...confirmDialog, open: false })}
        msg="Are you sure you want to delete this branch? This action cannot be undone."
        onClick={confirmDelete}
      />
    </>
  )
}

export default Organization
