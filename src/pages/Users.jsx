"use client"

import clsx from "clsx"
import { useEffect, useState, useRef, useMemo } from "react"
import { useLocation } from "react-router-dom"
import { IoMdAdd, IoMdTrash, IoMdSearch, IoMdRefresh } from "react-icons/io"
import { MdOutlineEdit, MdNavigateBefore, MdNavigateNext, MdFilterList, MdInfo } from "react-icons/md"
import { FaUserCircle, FaBuilding, FaEllipsisV } from "react-icons/fa"
import { toast } from "sonner"
import { AddUser, Button, ConfirmatioDialog, Title, UserAction, UserDetailsModal } from "../components"
import { useDeleteUserMutation, useGetTeamListsQuery, useUserActionMutation } from "../redux/slices/api/userApiSlice"
import { useGetAllRolesQuery } from "../redux/slices/api/roleApiSlice"
import { getInitials } from "../utils/index"
import { useSearchParams } from "react-router-dom"
import { usePermissions } from "../utils/PermissionsContext"
import { useGetBranchesQuery } from "../redux/slices/api/branchApiSlice"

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

const Users = () => {
  const [searchParams] = useSearchParams()
  const [searchTerm, setSearchTerm] = useState(searchParams.get("search") || "")
  const searchParam = searchParams.get("search")
  const [currentPage, setCurrentPage] = useState(1)
  const [usersPerPage, setUsersPerPage] = useState(10)
  const [activeDropdown, setActiveDropdown] = useState(null)
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const {
    data,
    isLoading: dataIsLoading,
    refetch,
  } = useGetTeamListsQuery({
    search: searchTerm,
  })
  const [deleteUser] = useDeleteUserMutation()
  const [userAction] = useUserActionMutation()
  const { data: roles, isLoading: isLoadingRoles } = useGetAllRolesQuery()
  const [openDialog, setOpenDialog] = useState(false)
  const [open, setOpen] = useState(false)
  const [openAction, setOpenAction] = useState(false)
  const [openDetailsModal, setOpenDetailsModal] = useState(false)
  const [selected, setSelected] = useState(null)
  const [statusFilter, setStatusFilter] = useState("all")

  const { permissions } = usePermissions()
  const { data: branches = [], isError } = useGetBranchesQuery()
  const initialBranch = branches.length > 0 ? branches[0]._id : ""
  const [selectedBranch, setSelectedBranch] = useState(initialBranch)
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

  const deleteClick = (id) => {
    setSelected(id)
    setOpenDialog(true)
  }

  useEffect(() => {
    if (branches.length > 0 && !searchTerm) {
      setSelectedBranch(branches[0]._id)
    }
  }, [branches, searchTerm])

  const handleBranchChange = (event) => {
    const selectedValue = event.target.value
    setSelectedBranch(selectedValue)
    setCurrentPage(1)
  }

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value)
    setCurrentPage(1)
  }

  const handleStatusFilterChange = (status) => {
    setStatusFilter(status)
    setCurrentPage(1)
    setIsFilterOpen(false)
  }

  const filteredUsers = useMemo(() => {
    if (!data) return []

    let filtered = data

    // If search term exists, filter by it
    if (searchTerm) {
      filtered = filtered.filter(
        (user) =>
          user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.title.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    } else {
      // If no search term, filter by selected branch
      filtered = filtered.filter((user) => user.branch === selectedBranch)
    }

    // Apply status filter
    if (statusFilter !== "all") {
      const isActive = statusFilter === "active"
      filtered = filtered.filter((user) => user.isActive === isActive)
    }

    return filtered
  }, [data, searchTerm, selectedBranch, statusFilter])

  const editClick = (el) => {
    setSelected(el)
    setOpen(true)
  }

  const addUserClick = () => {
    setSelected(null)
    setOpen(true)
  }

  const userStatusClick = (el) => {
    setSelected(el)
    setOpenAction(true)
  }

  const showDetailsClick = (el) => {
    setSelected(el)
    setOpenDetailsModal(true)
  }

  const deleteHandler = async () => {
    try {
      const res = await deleteUser(selected)
      refetch()
      toast.success(res?.data?.message)
      setSelected(null)
      setTimeout(() => {
        setOpenDialog(false)
      }, 500)
    } catch (error) {
      console.log(error)
      toast.error(error?.data?.message || error.error)
    }
  }

  const userActionHandler = async () => {
    try {
      const res = await userAction({
        isActive: !selected?.isActive,
        id: selected?._id,
      })
      refetch()
      toast.success(res?.data?.message)
      setSelected(null)
      setTimeout(() => {
        setOpenAction(false)
      }, 500)
    } catch (error) {
      console.log(error)
      toast.error(error?.data?.message || error.error)
    }
  }

  useEffect(() => {
    refetch()
  }, [open])

  const location = useLocation()
  const [hasReloaded, setHasReloaded] = useState(false)
  const reloadTimeoutRef = useRef(null)

  // Replace the existing reload useEffect with this updated version
  useEffect(() => {
    const currentPathname = location.pathname

    // Only attempt reload once when component mounts
    if (currentPathname === "/team" && !hasReloaded) {
      // Check if we need to refresh data
      if (!sessionStorage.getItem("teamReloaded")) {
        // Set loading state to true to show loading spinner
        // This will hide the reload from the user
        setIsLoading(true)

        // Mark as reloaded in session storage
        sessionStorage.setItem("teamReloaded", "true")

        // Use a shorter timeout to make it less noticeable
        reloadTimeoutRef.current = setTimeout(() => {
          // Instead of a full page reload, try to refetch data first
          refetch()
            .then(() => {
              // If refetch is successful, just update state
              setHasReloaded(true)
              setIsLoading(false)
            })
            .catch(() => {
              // Only if refetch fails, do a full reload but make it look like normal loading
              window.location.reload()
            })
        }, 50)
      } else {
        // Already reloaded in this session
        setHasReloaded(true)
        sessionStorage.removeItem("teamReloaded")
      }
    }

    // Smooth scroll to top
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" })

    return () => {
      if (reloadTimeoutRef.current) {
        clearTimeout(reloadTimeoutRef.current)
      }
    }
  }, [location.pathname]) // Remove hasReloaded from dependencies to prevent re-runs

  const getBranchNameById = (branchId) => {
    const branch = branches?.find((branch) => branch._id === branchId)
    return branch ? branch.name : "N/A"
  }

  // Pagination logic
  const indexOfLastUser = currentPage * usersPerPage
  const indexOfFirstUser = indexOfLastUser - usersPerPage
  const currentUsers = filteredUsers?.slice(indexOfFirstUser, indexOfLastUser)

  const totalPages = Math.ceil((filteredUsers?.length || 0) / usersPerPage)

  const paginate = (pageNumber) => setCurrentPage(pageNumber)

  const TableHeader = () => (
    <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
      <tr className="text-gray-700 dark:text-gray-300 text-left">
        <th className="py-3 px-4 font-medium text-sm">Full Name</th>
        <th className="py-3 px-4 font-medium text-sm">Title</th>
        <th className="py-3 px-4 font-medium text-sm">Email</th>
        <th className="py-3 px-4 font-medium text-sm">Branch</th>
        <th className="py-3 px-4 font-medium text-sm">Status</th>
        <th className="py-3 px-4 font-medium text-sm text-right">Actions</th>
      </tr>
    </thead>
  )

  // Replace the entire TableRow component with this simplified version that only has edit and delete buttons
  const TableRow = ({ user, index }) => (
    <tr
      className={`border-b border-gray-100 text-gray-700 dark:text-gray-300 hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors duration-150 ${index % 2 === 0 ? "bg-white dark:bg-gray-900" : "bg-gray-50/30 dark:bg-gray-900/30"}`}
    >
      <td className="py-3 px-4">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-full text-white flex items-center justify-center text-sm bg-gradient-to-br from-green-500 to-green-600 shadow-sm cursor-pointer hover:shadow-md transition-shadow duration-200"
            onClick={() => showDetailsClick(user)}
          >
            {user?.profilePicture ? (
              <img
                src={user.profilePicture || "/placeholder.svg"}
                alt={user.name}
                className="w-full h-full object-cover rounded-full"
              />
            ) : (
              <span className="text-white text-xs md:text-sm text-center font-medium">{getInitials(user.name)}</span>
            )}
          </div>
          <div>
            <div className="font-medium">{user.name}</div>
          </div>
        </div>
      </td>
      <td className="py-3 px-4 text-sm">{user.title || "—"}</td>
      <td className="py-3 px-4 text-sm">{user.email}</td>
      <td className="py-3 px-4 text-sm">
        <div className="flex items-center">
          <FaBuilding className="text-gray-400 mr-2" size={14} />
          {getBranchNameById(user.branch)}
        </div>
      </td>
      <td className="py-3 px-4">
        <button
          onClick={() => userStatusClick(user)}
          className={clsx(
            "w-fit px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1.5",
            user?.isActive
              ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
              : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
          )}
        >
          <span className={`w-2 h-2 rounded-full ${user?.isActive ? "bg-green-500" : "bg-yellow-500"}`}></span>
          {user?.isActive ? "Active" : "Disabled"}
        </button>
      </td>
      <td className="py-3 px-4 text-right">
        <div className="relative dropdown-container">
          <button
            onClick={(e) => {
              e.stopPropagation()
              setActiveDropdown(activeDropdown === user._id ? null : user._id)
            }}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-150"
          >
            <FaEllipsisV className="text-gray-500" />
          </button>

          {activeDropdown === user._id && (
            <div className="absolute right-0 mt-1 w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg z-10 border border-gray-200 dark:border-gray-700 animate-fadeIn">
              <div className="py-1">
                {permissions.includes("can view team list") && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      editClick(user)
                      setActiveDropdown(null)
                    }}
                    className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <MdOutlineEdit className="mr-2 text-blue-500" />
                    Edit User
                  </button>
                )}
                {permissions.includes("can view team list") && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      deleteClick(user?._id)
                      setActiveDropdown(null)
                    }}
                    className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                  >
                    <IoMdTrash className="mr-2" />
                    Delete User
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
      <td colSpan="6" className="py-8">
        <div className="flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-3">
            <FaUserCircle className="text-gray-400 text-3xl" />
          </div>
          <h3 className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-1">No users found</h3>
          <p className="text-gray-500 dark:text-gray-400 text-sm max-w-md mb-4">
            {searchTerm
              ? `No users match your search criteria "${searchTerm}"`
              : "There are no users in this branch yet"}
          </p>
          <button
            onClick={() => {
              setSearchTerm("")
              setStatusFilter("all")
            }}
            className="flex items-center px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors duration-150"
          >
            <IoMdRefresh className="mr-2" />
            Reset filters
          </button>
        </div>
      </td>
    </tr>
  )

  if (!permissions.includes("can view team list")) {
    return (
      <div className="py-16 text-center">
        <div className="w-16 h-16 bg-yellow-100 dark:bg-yellow-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
          <MdInfo className="text-yellow-500 text-3xl" />
        </div>
        <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">Access Restricted</h2>
        <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
          You do not have permission to view the team list. Please contact your administrator for access.
        </p>
      </div>
    )
  }

  return dataIsLoading || isLoading ? (
    <div className="py-16 flex flex-col items-center justify-center">
      <div className="w-16 h-16 relative mb-3">
        <div className="absolute top-0 left-0 w-full h-full rounded-full border-4 border-t-green-500 border-r-green-300 border-b-green-200 border-l-green-400 animate-spin"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full border-4 border-t-transparent border-r-green-400 border-b-green-500 border-l-transparent animate-spin animation-delay-150"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full border-4 border-t-green-200 border-r-transparent border-b-transparent border-l-green-300 animate-spin animation-delay-300"></div>
      </div>
      <p className="text-gray-600 dark:text-gray-400 font-medium">Loading team members...</p>
    </div>
  ) : (
    <>
      <style>{animationStyles}</style>
      <div className="w-full md:px-1 px-0 mb-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
          <div>
            <Title title="Team Members" />
            <p className="text-sm text-gray-500 mt-1">Manage your organization's team members</p>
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
                placeholder="Search team members..."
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

            {/* Filter dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsFilterOpen(!isFilterOpen)}
                className="flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                <MdFilterList />
                <span>Filter</span>
              </button>

              {isFilterOpen && (
                <div className="absolute right-0 mt-1 w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg z-10 border border-gray-200 dark:border-gray-700 animate-fadeIn">
                  <div className="py-1">
                    <div className="px-4 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-700">
                      Status
                    </div>
                    <button
                      onClick={() => handleStatusFilterChange("all")}
                      className={`flex items-center justify-between w-full px-4 py-2 text-sm ${statusFilter === "all" ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400" : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"}`}
                    >
                      <span>All Users</span>
                      {statusFilter === "all" && <span className="w-2 h-2 rounded-full bg-green-500"></span>}
                    </button>
                    <button
                      onClick={() => handleStatusFilterChange("active")}
                      className={`flex items-center justify-between w-full px-4 py-2 text-sm ${statusFilter === "active" ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400" : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"}`}
                    >
                      <span>Active Only</span>
                      {statusFilter === "active" && <span className="w-2 h-2 rounded-full bg-green-500"></span>}
                    </button>
                    <button
                      onClick={() => handleStatusFilterChange("inactive")}
                      className={`flex items-center justify-between w-full px-4 py-2 text-sm ${statusFilter === "inactive" ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400" : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"}`}
                    >
                      <span>Disabled Only</span>
                      {statusFilter === "inactive" && <span className="w-2 h-2 rounded-full bg-green-500"></span>}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Branch selector */}
            <select
              className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              value={selectedBranch}
              onChange={handleBranchChange}
              disabled={searchTerm !== ""}
            >
              {branches?.map((branch) => (
                <option key={branch._id} value={branch._id}>
                  {branch.name}
                </option>
              ))}
            </select>

            {/* Add user button */}
            <Button
              label="Add User"
              icon={<IoMdAdd className="text-lg" />}
              className="flex flex-row-reverse gap-1 items-center bg-gradient-to-r from-green-500 to-green-400 hover:from-green-600 hover:to-green-500 text-white rounded-lg py-2 px-4 shadow-sm hover:shadow transition-all duration-200"
              onClick={addUserClick}
            />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
          {/* Table header with stats */}
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-4">
                <div className="bg-green-100 dark:bg-green-900/30 px-3 py-1.5 rounded-lg">
                  <span className="text-sm font-medium text-green-700 dark:text-green-400">
                    {filteredUsers?.length || 0} Team Members
                  </span>
                </div>
                {statusFilter !== "all" && (
                  <div className="bg-blue-100 dark:bg-blue-900/30 px-3 py-1.5 rounded-lg flex items-center gap-2">
                    <span className="text-sm font-medium text-blue-700 dark:text-blue-400">
                      Filter: {statusFilter === "active" ? "Active" : "Disabled"}
                    </span>
                    <button
                      onClick={() => setStatusFilter("all")}
                      className="text-blue-500 hover:text-blue-700 dark:hover:text-blue-300"
                    >
                      ×
                    </button>
                  </div>
                )}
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

              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500 dark:text-gray-400">Show</span>
                <select
                  value={usersPerPage}
                  onChange={(e) => {
                    setUsersPerPage(Number(e.target.value))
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

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <TableHeader />
              <tbody>
                {currentUsers?.length > 0 ? (
                  currentUsers.map((user, index) => <TableRow key={user._id} user={user} index={index} />)
                ) : (
                  <EmptyState />
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination controls */}
          {filteredUsers?.length > 0 && (
            <div className="flex flex-col sm:flex-row justify-between items-center px-6 py-4 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 gap-4">
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Showing <span className="font-medium text-gray-700 dark:text-gray-300">{indexOfFirstUser + 1}</span> to{" "}
                <span className="font-medium text-gray-700 dark:text-gray-300">
                  {Math.min(indexOfLastUser, filteredUsers?.length || 0)}
                </span>{" "}
                of <span className="font-medium text-gray-700 dark:text-gray-300">{filteredUsers?.length || 0}</span>{" "}
                users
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

      <AddUser
        open={open}
        setOpen={setOpen}
        userData={selected}
        branch={selectedBranch}
        roles={roles}
        key={new Date().getTime().toString()}
      />

      <ConfirmatioDialog open={openDialog} setOpen={setOpenDialog} onClick={deleteHandler} />

      <UserAction open={openAction} setOpen={setOpenAction} onClick={userActionHandler} />

      {permissions.includes("can evaluate performance") && (
        <UserDetailsModal open={openDetailsModal} setOpen={setOpenDetailsModal} userData={selected} />
      )}
    </>
  )
}

export default Users
