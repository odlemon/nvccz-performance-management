"use client"

import { useState, useRef, useEffect } from "react"
import { toast } from "sonner"
import clsx from "clsx"
import {
  MdKeyboardArrowDown,
  MdKeyboardArrowUp,
  MdKeyboardDoubleArrowUp,
  MdOutlineEdit,
  MdFilterList,
} from "react-icons/md"
import { IoMdTrash } from "react-icons/io"
import { useTrashTaskMutation } from "../redux/slices/api/taskApiSlice.js"
import { BGS, TASK_TYPE, formatDate } from "../utils/index.js"
import { ConfirmatioDialog, UserInfo } from "./index"
import { AddTask, TaskAssets, TaskColor } from "./tasks"

const ICONS = {
  high: <MdKeyboardDoubleArrowUp />,
  medium: <MdKeyboardArrowUp />,
  low: <MdKeyboardArrowDown />,
}

const PRIOTITYSTYELS = {
  high: "text-red-500",
  medium: "text-yellow-500",
  low: "text-green-500",
}

const ObjectivesTable = ({ tasks, status: initialStatus }) => {
  const [openDialog, setOpenDialog] = useState(false)
  const [selected, setSelected] = useState(null)
  const [openEdit, setOpenEdit] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [filterType, setFilterType] = useState("status") // "status" or "priority"
  const [statusFilter, setStatusFilter] = useState(initialStatus || "all")
  const [priorityFilter, setPriorityFilter] = useState("all")
  const [showFilterDropdown, setShowFilterDropdown] = useState(false)
  const [showPerPageDropdown, setShowPerPageDropdown] = useState(false)

  const filterRef = useRef(null)
  const perPageRef = useRef(null)

  const [deleteTask] = useTrashTaskMutation()

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (filterRef.current && !filterRef.current.contains(event.target)) {
        setShowFilterDropdown(false)
      }
      if (perPageRef.current && !perPageRef.current.contains(event.target)) {
        setShowPerPageDropdown(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  // Filter tasks based on status and priority
  const filteredTasks = tasks.filter((task) => {
    const matchesStatus = statusFilter === "all" || task?.stage === statusFilter
    const matchesPriority = priorityFilter === "all" || task.priority === priorityFilter
    return matchesStatus && matchesPriority
  })

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage
  const indexOfFirstItem = indexOfLastItem - itemsPerPage
  const currentItems = filteredTasks.slice(indexOfFirstItem, indexOfLastItem)
  const totalPages = Math.ceil(filteredTasks.length / itemsPerPage)

  const deleteClicks = (id) => {
    setSelected(id)
    setOpenDialog(true)
  }

  const editClickHandler = (el) => {
    setSelected(el)
    setOpenEdit(true)
  }

  const deleteHandler = async () => {
    try {
      const res = await deleteTask({
        id: selected,
      }).unwrap()

      toast.success(res?.message)

      setTimeout(() => {
        setOpenDialog(false)
        window.location.reload()
      }, 500)
    } catch (err) {
      console.log(err)
      toast.error(err?.data?.message || err.error)
    }
  }

  const nextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1)
    }
  }

  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1)
    }
  }

  const handleFilterTypeChange = (type) => {
    setFilterType(type)
  }

  const handleStatusFilterChange = (value) => {
    setStatusFilter(value)
    setShowFilterDropdown(false)
    setCurrentPage(1) // Reset to first page when filter changes
  }

  const handlePriorityFilterChange = (value) => {
    setPriorityFilter(value)
    setShowFilterDropdown(false)
    setCurrentPage(1) // Reset to first page when filter changes
  }

  const handleItemsPerPageChange = (value) => {
    setItemsPerPage(value)
    setShowPerPageDropdown(false)
    setCurrentPage(1) // Reset to first page when items per page changes
  }

  return (
    <>
      <div className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
        {/* Table Header with Filters */}
        <div className="p-4 flex flex-wrap justify-between items-center gap-3 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800">
            {statusFilter !== "all" ? (
              <span className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${TASK_TYPE[statusFilter]}`}></span>
                <span className="capitalize">{statusFilter}</span> Objectives
              </span>
            ) : (
              "All Objectives"
            )}
            <span className="ml-2 text-sm font-normal text-gray-500">({filteredTasks.length})</span>
          </h2>

          <div className="flex items-center gap-3">
            {/* Filter Dropdown */}
            <div className="relative" ref={filterRef}>
              <button
                className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-md text-gray-700 hover:bg-gray-50"
                onClick={() => setShowFilterDropdown(!showFilterDropdown)}
              >
                <MdFilterList className="text-gray-500" />
                Filter
                <MdKeyboardArrowDown className="text-gray-500" />
              </button>

              {showFilterDropdown && (
                <div className="absolute right-0 mt-1 w-56 bg-white border border-gray-200 rounded-md shadow-lg z-10 max-h-60 overflow-y-auto">
                  <div className="p-2 border-b border-gray-100 sticky top-0 bg-white z-20">
                    <div className="flex gap-2">
                      <button
                        className={`px-3 py-1 text-sm rounded-md ${
                          filterType === "status" ? "bg-green-100 text-green-700" : "hover:bg-gray-100"
                        }`}
                        onClick={() => handleFilterTypeChange("status")}
                      >
                        Status
                      </button>
                      <button
                        className={`px-3 py-1 text-sm rounded-md ${
                          filterType === "priority" ? "bg-green-100 text-green-700" : "hover:bg-gray-100"
                        }`}
                        onClick={() => handleFilterTypeChange("priority")}
                      >
                        Priority
                      </button>
                    </div>
                  </div>

                  <div className="overflow-y-auto max-h-48">
                    {filterType === "status" ? (
                      <div className="p-2">
                        <div
                          className="flex items-center justify-between px-3 py-2 hover:bg-gray-50 cursor-pointer"
                          onClick={() => handleStatusFilterChange("all")}
                        >
                          <span>All Objectives</span>
                          {statusFilter === "all" && <span className="w-2 h-2 rounded-full bg-green-500"></span>}
                        </div>
                        <div
                          className="flex items-center justify-between px-3 py-2 hover:bg-gray-50 cursor-pointer"
                          onClick={() => handleStatusFilterChange("completed")}
                        >
                          <span>Completed Only</span>
                          {statusFilter === "completed" && <span className="w-2 h-2 rounded-full bg-green-500"></span>}
                        </div>
                        <div
                          className="flex items-center justify-between px-3 py-2 hover:bg-gray-50 cursor-pointer"
                          onClick={() => handleStatusFilterChange("in progress")}
                        >
                          <span>In Progress Only</span>
                          {statusFilter === "in progress" && <span className="w-2 h-2 rounded-full bg-green-500"></span>}
                        </div>
                        <div
                          className="flex items-center justify-between px-3 py-2 hover:bg-gray-50 cursor-pointer"
                          onClick={() => handleStatusFilterChange("todo")}
                        >
                          <span>Todo Only</span>
                          {statusFilter === "todo" && <span className="w-2 h-2 rounded-full bg-green-500"></span>}
                        </div>
                        <div
                          className="flex items-center justify-between px-3 py-2 hover:bg-gray-50 cursor-pointer"
                          onClick={() => handleStatusFilterChange("overdue")}
                        >
                          <span>Overdue Only</span>
                          {statusFilter === "overdue" && <span className="w-2 h-2 rounded-full bg-green-500"></span>}
                        </div>
                      </div>
                    ) : (
                      <div className="p-2">
                        <div
                          className="flex items-center justify-between px-3 py-2 hover:bg-gray-50 cursor-pointer"
                          onClick={() => handlePriorityFilterChange("all")}
                        >
                          <span>All Priorities</span>
                          {priorityFilter === "all" && <span className="w-2 h-2 rounded-full bg-green-500"></span>}
                        </div>
                        <div
                          className="flex items-center justify-between px-3 py-2 hover:bg-gray-50 cursor-pointer"
                          onClick={() => handlePriorityFilterChange("high")}
                        >
                          <span>High Only</span>
                          {priorityFilter === "high" && <span className="w-2 h-2 rounded-full bg-green-500"></span>}
                        </div>
                        <div
                          className="flex items-center justify-between px-3 py-2 hover:bg-gray-50 cursor-pointer"
                          onClick={() => handlePriorityFilterChange("medium")}
                        >
                          <span>Medium Only</span>
                          {priorityFilter === "medium" && <span className="w-2 h-2 rounded-full bg-green-500"></span>}
                        </div>
                        <div
                          className="flex items-center justify-between px-3 py-2 hover:bg-gray-50 cursor-pointer"
                          onClick={() => handlePriorityFilterChange("low")}
                        >
                          <span>Low Only</span>
                          {priorityFilter === "low" && <span className="w-2 h-2 rounded-full bg-green-500"></span>}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Show Per Page Dropdown */}
            <div className="relative" ref={perPageRef}>
              <button
                className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-md text-gray-700 hover:bg-gray-50"
                onClick={() => setShowPerPageDropdown(!showPerPageDropdown)}
              >
                Show: {itemsPerPage}
                <MdKeyboardArrowDown className="text-gray-500" />
              </button>

              {showPerPageDropdown && (
                <div className="absolute right-0 mt-1 w-32 bg-white border border-gray-200 rounded-md shadow-lg z-10 max-h-48 overflow-y-auto">
                  <div className="p-2">
                    {[5, 10, 20, 50].map((number) => (
                      <div
                        key={number}
                        className="flex items-center justify-between px-3 py-2 hover:bg-gray-50 cursor-pointer"
                        onClick={() => handleItemsPerPageChange(number)}
                      >
                        <span>{number} per page</span>
                        {itemsPerPage === number && <span className="w-2 h-2 rounded-full bg-green-500"></span>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="text-left text-gray-600 text-sm border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 font-medium">Task Title</th>
                <th className="px-6 py-3 font-medium">Priority</th>
                <th className="px-6 py-3 font-medium">Created At</th>
                <th className="px-6 py-3 font-medium">Assets</th>
                <th className="px-6 py-3 font-medium">Team</th>
                <th className="px-6 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.length > 0 ? (
                currentItems.map((task, index) => (
                  <tr
                    key={task._id || index}
                    className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-start gap-3">
                        <TaskColor className={TASK_TYPE[task.stage]} />
                        <div>
                          <p className="font-medium text-gray-800 line-clamp-2">{task?.title}</p>
                          {task.stage === "overdue" && (
                            <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-600 mt-1 inline-block">
                              Overdue
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex gap-1 items-center">
                        <span className={clsx("text-lg", PRIOTITYSTYELS[task?.priority])}>{ICONS[task?.priority]}</span>
                        <span className="capitalize line-clamp-1">{task?.priority} Priority</span>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-gray-600">{formatDate(new Date(task?.date))}</td>

                    <td className="px-6 py-4">
                      <TaskAssets
                        activities={task?.activities?.length}
                        subTasks={task?.subTasks?.length}
                        assets={task?.assets?.length}
                      />
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex">
                        {task?.team?.map((m, index) => (
                          <div
                            key={m._id || index}
                            className={clsx(
                              "w-7 h-7 rounded-full text-white flex items-center justify-center text-sm -mr-1",
                              BGS[index % BGS?.length],
                            )}
                          >
                            <UserInfo user={m} />
                          </div>
                        ))}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex gap-3 justify-end">
                        <button
                          onClick={() => editClickHandler(task)}
                          className="text-gray-600 hover:text-gray-900"
                          title="Edit objective"
                        >
                          <MdOutlineEdit className="text-xl" />
                        </button>

                        <button
                          onClick={() => deleteClicks(task._id)}
                          className="text-gray-600 hover:text-gray-900"
                          title="Delete objective"
                        >
                          <IoMdTrash className="text-xl" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <p className="text-gray-500 font-medium">No objectives found</p>
                      <p className="text-gray-400 text-sm mt-1">
                        {filterType === "priority" && priorityFilter !== "all"
                          ? `No ${priorityFilter} priority objectives available`
                          : statusFilter !== "all"
                            ? `No ${statusFilter} objectives available`
                            : "No objectives available"}
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-6 py-3 border-t border-gray-200 flex justify-between items-center text-sm">
          <div className="text-gray-500">
            Showing <span className="font-medium">{Math.min(indexOfFirstItem + 1, filteredTasks.length)}</span> to{" "}
            <span className="font-medium">{Math.min(indexOfLastItem, filteredTasks.length)}</span> of{" "}
            <span className="font-medium">{filteredTasks.length}</span> objectives
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={prevPage}
              disabled={currentPage === 1}
              className={`px-3 py-1 rounded border ${
                currentPage === 1
                  ? "border-gray-200 text-gray-400 cursor-not-allowed"
                  : "border-gray-300 text-gray-700 hover:bg-gray-50"
              }`}
            >
              Previous
            </button>
            <button
              onClick={nextPage}
              disabled={currentPage === totalPages || totalPages === 0}
              className={`px-3 py-1 rounded ${
                currentPage === totalPages || totalPages === 0
                  ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                  : "bg-green-500 text-white hover:bg-green-600"
              }`}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      <ConfirmatioDialog open={openDialog} setOpen={setOpenDialog} onClick={deleteHandler} />

      <AddTask open={openEdit} setOpen={setOpenEdit} task={selected} key={new Date().getTime()} />
    </>
  )
}

export default ObjectivesTable