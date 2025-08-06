"use client"

import clsx from "clsx"
import { useState } from "react"
import {
  MdDelete,
  MdKeyboardArrowDown,
  MdKeyboardArrowUp,
  MdKeyboardDoubleArrowUp,
  MdOutlineRestore,
  MdInfo,
  MdFilterList,
  MdNavigateBefore,
  MdNavigateNext,
} from "react-icons/md"
import { IoMdRefresh, IoMdSearch } from "react-icons/io"
import { toast } from "sonner"
import { Button, DeleteDialog, Title } from "../components"
import { TaskColor } from "../components/tasks"
import { useDeleteRestoreTaskMutation, useGetTrashedTaskQuery } from "../redux/slices/api/taskApiSlice"
import { TASK_TYPE } from "../utils/index"
import { useSearchParams } from "react-router-dom"
import { usePermissions } from "../utils/PermissionsContext"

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

const ICONS = {
  high: <MdKeyboardDoubleArrowUp />,
  medium: <MdKeyboardArrowUp />,
  low: <MdKeyboardArrowDown />,
}

const Trash = () => {
  const [searchParams] = useSearchParams()
  const [searchTerm, setSearchTerm] = useState(searchParams.get("search") || "")
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [stageFilter, setStageFilter] = useState("all")
  const [priorityFilter, setPriorityFilter] = useState("all")
  const [isLoading, setIsLoading] = useState(false)

  const [openDialog, setOpenDialog] = useState(false)
  const [msg, setMsg] = useState(null)
  const [type, setType] = useState("delete")
  const [selected, setSelected] = useState("")

  const { permissions } = usePermissions()

  const {
    data,
    isLoading: dataIsLoading,
    refetch,
  } = useGetTrashedTaskQuery({
    strQuery: "",
    isTrashed: "true",
    search: searchTerm,
  })
  const [deleteRestoreTask] = useDeleteRestoreTaskMutation()

  const deleteAllClick = () => {
    setType("deleteAll")
    setMsg("Do you want to permanently delete all items? This action cannot be undone.")
    setOpenDialog(true)
  }

  const restoreAllClick = () => {
    setType("restoreAll")
    setMsg("Do you want to restore all items in the trash?")
    setOpenDialog(true)
  }

  const deleteClick = (id) => {
    setType("delete")
    setSelected(id)
    setMsg("Do you want to permanently delete this item? This action cannot be undone.")
    setOpenDialog(true)
  }

  const restoreClick = (id) => {
    setSelected(id)
    setType("restore")
    setMsg("Do you want to restore the selected item?")
    setOpenDialog(true)
  }

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value)
    setCurrentPage(1)
  }

  const handleStageFilterChange = (stage) => {
    setStageFilter(stage)
    setCurrentPage(1)
    setIsFilterOpen(false)
  }

  const handlePriorityFilterChange = (priority) => {
    setPriorityFilter(priority)
    setCurrentPage(1)
    setIsFilterOpen(false)
  }

  // Filter tasks based on search term, stage, and priority
  const filteredTasks = data?.tasks
    ? data.tasks.filter((task) => {
        // Search filter
        const matchesSearch = searchTerm ? task.title.toLowerCase().includes(searchTerm.toLowerCase()) : true

        // Stage filter
        const matchesStage = stageFilter === "all" ? true : task.stage === stageFilter

        // Priority filter
        const matchesPriority = priorityFilter === "all" ? true : task.priority === priorityFilter

        return matchesSearch && matchesStage && matchesPriority
      })
    : []

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage
  const indexOfFirstItem = indexOfLastItem - itemsPerPage
  const currentItems = filteredTasks.slice(indexOfFirstItem, indexOfLastItem)
  const totalPages = Math.ceil(filteredTasks.length / itemsPerPage)
  const paginate = (pageNumber) => setCurrentPage(pageNumber)

  const deleteRestoreHandler = async () => {
    try {
      setIsLoading(true)
      let res = null

      switch (type) {
        case "delete":
          res = await deleteRestoreTask({
            id: selected,
            actionType: "delete",
          }).unwrap()
          break
        case "deleteAll":
          res = await deleteRestoreTask({
            id: "",
            actionType: "deleteAll",
          }).unwrap()
          break
        case "restore":
          res = await deleteRestoreTask({
            id: selected,
            actionType: "restore",
          }).unwrap()
          break
        case "restoreAll":
          res = await deleteRestoreTask({
            id: "",
            actionType: "restoreAll",
          }).unwrap()
          break
      }

      toast.success(res?.message)

      setTimeout(() => {
        setOpenDialog(false)
        refetch()
        setIsLoading(false)
      }, 500)
    } catch (err) {
      console.log(err)
      toast.error(err?.data?.message || err.error)
      setIsLoading(false)
    }
  }

  const TableHeader = () => (
    <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
      <tr className="text-gray-700 dark:text-gray-300 text-left">
        <th className="py-3 px-4 font-medium text-sm">Objective Title</th>
        <th className="py-3 px-4 font-medium text-sm">Priority</th>
        <th className="py-3 px-4 font-medium text-sm">Stage</th>
        <th className="py-3 px-4 font-medium text-sm">Modified On</th>
        <th className="py-3 px-4 font-medium text-sm text-right">Actions</th>
      </tr>
    </thead>
  )

  const TableRow = ({ item, index }) => (
    <tr
      className={`border-b border-gray-100 text-gray-700 dark:text-gray-300 hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors duration-150 ${
        index % 2 === 0 ? "bg-white dark:bg-gray-900" : "bg-gray-50/30 dark:bg-gray-900/30"
      }`}
    >
      <td className="py-3 px-4">
        <div className="flex items-center gap-3">
          <TaskColor className={TASK_TYPE[item.stage]} />
          <p className="line-clamp-2 font-medium">{item?.title}</p>
        </div>
      </td>
      <td className="py-3 px-4 capitalize">
        <div className="flex gap-2 items-center">
          <span
            className={clsx(
              "flex items-center justify-center w-6 h-6 rounded-full",
              item.priority === "high"
                ? "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
                : item.priority === "medium"
                  ? "bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400"
                  : "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400",
            )}
          >
            {ICONS[item?.priority]}
          </span>
          <span className="text-sm">{item?.priority}</span>
        </div>
      </td>
      <td className="py-3 px-4">
        <span
          className={clsx(
            "px-2.5 py-1 text-xs font-medium rounded-full",
            item.stage === "completed"
              ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
              : item.stage === "in progress"
                ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                : item.stage === "todo"
                  ? "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400"
                  : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
          )}
        >
          {item?.stage}
        </span>
      </td>
      <td className="py-3 px-4 text-sm">{new Date(item?.date).toLocaleDateString()}</td>
      <td className="py-3 px-4 text-right">
        <div className="flex items-center justify-end gap-2">
          <button
            onClick={() => restoreClick(item._id)}
            className="p-2 rounded-full text-gray-600 hover:text-green-600 hover:bg-green-50 dark:text-gray-400 dark:hover:text-green-400 dark:hover:bg-green-900/20 transition-colors duration-150"
            title="Restore item"
          >
            <MdOutlineRestore className="text-lg" />
          </button>
          <button
            onClick={() => deleteClick(item._id)}
            className="p-2 rounded-full text-gray-600 hover:text-red-600 hover:bg-red-50 dark:text-gray-400 dark:hover:text-red-400 dark:hover:bg-red-900/20 transition-colors duration-150"
            title="Delete permanently"
          >
            <MdDelete className="text-lg" />
          </button>
        </div>
      </td>
    </tr>
  )

  const EmptyState = () => (
    <tr>
      <td colSpan="5" className="py-8">
        <div className="flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-3">
            <MdDelete className="text-gray-400 text-3xl" />
          </div>
          <h3 className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-1">No trashed items found</h3>
          <p className="text-gray-500 dark:text-gray-400 text-sm max-w-md mb-4">
            {searchTerm || stageFilter !== "all" || priorityFilter !== "all"
              ? "No items match your search criteria"
              : "Your trash is empty"}
          </p>
          {(searchTerm || stageFilter !== "all" || priorityFilter !== "all") && (
            <button
              onClick={() => {
                setSearchTerm("")
                setStageFilter("all")
                setPriorityFilter("all")
              }}
              className="flex items-center px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors duration-150"
            >
              <IoMdRefresh className="mr-2" />
              Reset filters
            </button>
          )}
        </div>
      </td>
    </tr>
  )

  if (!permissions.includes("can delete task")) {
    return (
      <div className="py-16 text-center">
        <div className="w-16 h-16 bg-yellow-100 dark:bg-yellow-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
          <MdInfo className="text-yellow-500 text-3xl" />
        </div>
        <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">Access Restricted</h2>
        <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
          You do not have permission to view the trash. Please contact your administrator for access.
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
      <p className="text-gray-600 dark:text-gray-400 font-medium">Loading trashed items...</p>
    </div>
  ) : (
    <>
      <style>{animationStyles}</style>
      <div className="w-full md:px-1 px-0 mb-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
          <div>
            <Title title="Trash" />
            <p className="text-sm text-gray-500 mt-1">View and manage your trashed objectives</p>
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
                placeholder="Search trash..."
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
                <div className="absolute right-0 mt-1 w-56 bg-white dark:bg-gray-800 rounded-md shadow-lg z-10 border border-gray-200 dark:border-gray-700 animate-fadeIn">
                  <div className="py-1">
                    <div className="px-4 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-700">
                      Stage
                    </div>
                    <button
                      onClick={() => handleStageFilterChange("all")}
                      className={`flex items-center justify-between w-full px-4 py-2 text-sm ${
                        stageFilter === "all"
                          ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400"
                          : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                      }`}
                    >
                      <span>All Stages</span>
                      {stageFilter === "all" && <span className="w-2 h-2 rounded-full bg-green-500"></span>}
                    </button>
                    <button
                      onClick={() => handleStageFilterChange("completed")}
                      className={`flex items-center justify-between w-full px-4 py-2 text-sm ${
                        stageFilter === "completed"
                          ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400"
                          : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                      }`}
                    >
                      <span>Completed</span>
                      {stageFilter === "completed" && <span className="w-2 h-2 rounded-full bg-green-500"></span>}
                    </button>
                    <button
                      onClick={() => handleStageFilterChange("in progress")}
                      className={`flex items-center justify-between w-full px-4 py-2 text-sm ${
                        stageFilter === "in progress"
                          ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400"
                          : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                      }`}
                    >
                      <span>In Progress</span>
                      {stageFilter === "in progress" && <span className="w-2 h-2 rounded-full bg-green-500"></span>}
                    </button>
                    <button
                      onClick={() => handleStageFilterChange("todo")}
                      className={`flex items-center justify-between w-full px-4 py-2 text-sm ${
                        stageFilter === "todo"
                          ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400"
                          : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                      }`}
                    >
                      <span>To Do</span>
                      {stageFilter === "todo" && <span className="w-2 h-2 rounded-full bg-green-500"></span>}
                    </button>
                    <button
                      onClick={() => handleStageFilterChange("overdue")}
                      className={`flex items-center justify-between w-full px-4 py-2 text-sm ${
                        stageFilter === "overdue"
                          ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400"
                          : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                      }`}
                    >
                      <span>Overdue</span>
                      {stageFilter === "overdue" && <span className="w-2 h-2 rounded-full bg-green-500"></span>}
                    </button>

                    <div className="px-4 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 border-t border-b border-gray-100 dark:border-gray-700 mt-1">
                      Priority
                    </div>
                    <button
                      onClick={() => handlePriorityFilterChange("all")}
                      className={`flex items-center justify-between w-full px-4 py-2 text-sm ${
                        priorityFilter === "all"
                          ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400"
                          : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                      }`}
                    >
                      <span>All Priorities</span>
                      {priorityFilter === "all" && <span className="w-2 h-2 rounded-full bg-green-500"></span>}
                    </button>
                    <button
                      onClick={() => handlePriorityFilterChange("high")}
                      className={`flex items-center justify-between w-full px-4 py-2 text-sm ${
                        priorityFilter === "high"
                          ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400"
                          : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                      }`}
                    >
                      <span>High</span>
                      {priorityFilter === "high" && <span className="w-2 h-2 rounded-full bg-green-500"></span>}
                    </button>
                    <button
                      onClick={() => handlePriorityFilterChange("medium")}
                      className={`flex items-center justify-between w-full px-4 py-2 text-sm ${
                        priorityFilter === "medium"
                          ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400"
                          : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                      }`}
                    >
                      <span>Medium</span>
                      {priorityFilter === "medium" && <span className="w-2 h-2 rounded-full bg-green-500"></span>}
                    </button>
                    <button
                      onClick={() => handlePriorityFilterChange("low")}
                      className={`flex items-center justify-between w-full px-4 py-2 text-sm ${
                        priorityFilter === "low"
                          ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400"
                          : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                      }`}
                    >
                      <span>Low</span>
                      {priorityFilter === "low" && <span className="w-2 h-2 rounded-full bg-green-500"></span>}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Action buttons */}
            {filteredTasks.length > 0 && (
              <>
                <Button
                  label="Restore All"
                  icon={<MdOutlineRestore className="text-lg" />}
                  className="flex flex-row-reverse gap-1 items-center bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg py-2 px-4 shadow-sm transition-all duration-200"
                  onClick={restoreAllClick}
                />
                <Button
                  label="Delete All"
                  icon={<MdDelete className="text-lg" />}
                  className="flex flex-row-reverse gap-1 items-center bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/30 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg py-2 px-4 shadow-sm transition-all duration-200"
                  onClick={deleteAllClick}
                />
              </>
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
                    {filteredTasks.length} Items
                  </span>
                </div>
                {stageFilter !== "all" && (
                  <div className="bg-blue-100 dark:bg-blue-900/30 px-3 py-1.5 rounded-lg flex items-center gap-2">
                    <span className="text-sm font-medium text-blue-700 dark:text-blue-400">
                      Stage: {stageFilter.charAt(0).toUpperCase() + stageFilter.slice(1)}
                    </span>
                    <button
                      onClick={() => setStageFilter("all")}
                      className="text-blue-500 hover:text-blue-700 dark:hover:text-blue-300"
                    >
                      ×
                    </button>
                  </div>
                )}
                {priorityFilter !== "all" && (
                  <div className="bg-purple-100 dark:bg-purple-900/30 px-3 py-1.5 rounded-lg flex items-center gap-2">
                    <span className="text-sm font-medium text-purple-700 dark:text-purple-400">
                      Priority: {priorityFilter.charAt(0).toUpperCase() + priorityFilter.slice(1)}
                    </span>
                    <button
                      onClick={() => setPriorityFilter("all")}
                      className="text-purple-500 hover:text-purple-700 dark:hover:text-purple-300"
                    >
                      ×
                    </button>
                  </div>
                )}
                {searchTerm && (
                  <div className="bg-amber-100 dark:bg-amber-900/30 px-3 py-1.5 rounded-lg flex items-center gap-2">
                    <span className="text-sm font-medium text-amber-700 dark:text-amber-400">Search: {searchTerm}</span>
                    <button
                      onClick={() => setSearchTerm("")}
                      className="text-amber-500 hover:text-amber-700 dark:hover:text-amber-300"
                    >
                      ×
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500 dark:text-gray-400">Show</span>
                <select
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(Number(e.target.value))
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
                {currentItems.length > 0 ? (
                  currentItems.map((item, index) => <TableRow key={item._id} item={item} index={index} />)
                ) : (
                  <EmptyState />
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination controls */}
          {filteredTasks.length > 0 && (
            <div className="flex flex-col sm:flex-row justify-between items-center px-6 py-4 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 gap-4">
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Showing <span className="font-medium text-gray-700 dark:text-gray-300">{indexOfFirstItem + 1}</span> to{" "}
                <span className="font-medium text-gray-700 dark:text-gray-300">
                  {Math.min(indexOfLastItem, filteredTasks.length)}
                </span>{" "}
                of <span className="font-medium text-gray-700 dark:text-gray-300">{filteredTasks.length}</span> items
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

      <DeleteDialog 
  open={openDialog} 
  setOpen={setOpenDialog} 
  msg={msg} 
  onClick={deleteRestoreHandler} 
  actionType={type} // Pass the action type
  setMsg={setMsg}
  setType={setType}
/>
    </>
  )
}

export default Trash
