"use client"

import { useState, useMemo, useEffect } from "react"
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd"
import clsx from "clsx"
import { MdKeyboardArrowDown, MdKeyboardArrowUp, MdKeyboardDoubleArrowUp } from "react-icons/md"
import { FaChevronLeft, FaChevronRight } from "react-icons/fa"
import { useSelector } from "react-redux"
import { BGS, PRIOTITYSTYELS, TASK_TYPE, formatDate } from "../../utils/index.js"
import UserInfo from "../UserInfo.jsx"
import { AddSubTask, TaskAssets, TaskColor, TaskDialog } from "./index"
import TaskTitle from "./TaskTitle"
import { toast } from "sonner"
import { useUpdateTaskMutation } from "../../redux/slices/api/taskApiSlice"
import { usePermissions } from "../../utils/PermissionsContext"

const ICONS = {
  high: <MdKeyboardDoubleArrowUp />,
  medium: <MdKeyboardArrowUp />,
  low: <MdKeyboardArrowDown />,
}

const COLUMNS = ["todo", "in progress", "completed", "overdue"]
const TASKS_PER_PAGE = 4

// Helper function to format values with unit symbols
const formatValueWithUnit = (task) => {
  if (!task) return ""

  // For Metric type KPIs
  if (task?.kpi?.type === "Metric") {
    const value = task.monetaryValue

    // Check if KPI has unit symbol and position
    if (task?.kpi?.unitSymbol) {
      if (task?.kpi?.unitPosition === "prefix") {
        return `${task.kpi.unitSymbol}${value}`
      } else {
        return `${value}${task.kpi.unitSymbol}`
      }
    }

    // Check if we can infer a unit symbol from the KPI name
    if (task?.kpi?.name) {
      const kpiName = task.kpi.name.toLowerCase()
      if (
        kpiName.includes("dollar") ||
        kpiName.includes("cost") ||
        kpiName.includes("revenue") ||
        kpiName.includes("price") ||
        kpiName.includes("sale")
      ) {
        return `$${value}`
      }
    }

    // No unit symbol, just show the value
    return `${value}`
  }
  // For Percentage type KPIs
  else {
    const value = `${task?.ruleset ? task.ruleset + " " : ""}${task?.percentValue}`

    // Check if KPI has unit symbol
    if (task?.kpi?.unitSymbol) {
      if (task?.kpi?.unitPosition === "prefix") {
        return `${task.kpi.unitSymbol}${value}`
      } else {
        return `${value}${task.kpi.unitSymbol}`
      }
    }

    // Default to % for percentage types
    return `${value}%`
  }
}

const BoardView = ({ tasks, selectedDepartment, status, branch, myKPIs = [] }) => {
  const { user } = useSelector((state) => state.auth)
  const [open, setOpen] = useState(false)
  const [taskList, setTaskList] = useState(tasks)
  const { permissions } = usePermissions()
  const [currentPage, setCurrentPage] = useState(1)

  // Log tasks data when component mounts or tasks change
  useEffect(() => {
    console.log("=== TASKS DATA ===")
    console.log("All tasks:", tasks)

    // Log the first task in detail if available
    if (tasks && tasks.length > 0) {
      console.log("First task details:", tasks[0])
      console.log("First task KPI:", tasks[0]?.kpi)
      console.log("KPI type:", tasks[0]?.kpi?.type)
      console.log("KPI unit symbol:", tasks[0]?.kpi?.unitSymbol)
      console.log("KPI unit position:", tasks[0]?.kpi?.unitPosition)
      console.log("Monetary value:", tasks[0]?.monetaryValue)
      console.log("Percent value:", tasks[0]?.percentValue)
    }

    // Check if any tasks have unit symbols
    const tasksWithUnitSymbols = tasks?.filter((task) => task?.kpi?.unitSymbol)
    console.log("Tasks with unit symbols:", tasksWithUnitSymbols)

    if (tasksWithUnitSymbols && tasksWithUnitSymbols.length > 0) {
      console.log("Example task with unit symbol:", tasksWithUnitSymbols[0])
    }

    console.log("=== END TASKS DATA ===")
  }, [tasks])

  const [updateTask, { isLoading, isError, isSuccess }] = useUpdateTaskMutation()

  useEffect(() => {
    setTaskList(tasks)
  }, [tasks])

  const filteredTasks = useMemo(() => {
    return taskList.filter((task) => {
      const isInDepartment = selectedDepartment ? task.department === selectedDepartment : true
      return isInDepartment
    })
  }, [taskList, selectedDepartment])

  const groupedTasks = useMemo(() => {
    return COLUMNS.reduce((acc, column) => {
      acc[column] = filteredTasks.filter((task) => task.stage.toLowerCase() === column)
      return acc
    }, {})
  }, [filteredTasks])

  const paginatedTasks = useMemo(() => {
    return COLUMNS.reduce((acc, column) => {
      const startIndex = (currentPage - 1) * TASKS_PER_PAGE
      const endIndex = startIndex + TASKS_PER_PAGE
      acc[column] = groupedTasks[column].slice(startIndex, endIndex)
      return acc
    }, {})
  }, [groupedTasks, currentPage])

  const maxTasks = useMemo(() => {
    return Math.max(...COLUMNS.map((column) => groupedTasks[column].length))
  }, [groupedTasks])

  const totalPages = useMemo(() => {
    return Math.ceil(maxTasks / TASKS_PER_PAGE)
  }, [maxTasks])

  const totalTasks = filteredTasks.length

  const columnsToDisplay = ["todo", "in progress", "completed", "overdue"].includes(status) ? [status] : COLUMNS

  const getPercentage = (column) => {
    const columnTasks = groupedTasks[column].length
    return totalTasks > 0 ? ((columnTasks / totalTasks) * 100).toFixed(2) : 0
  }

  const getTaskId = (task) => {
    return task.id || task._id || task.taskId || JSON.stringify(task)
  }

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
  }

  const handlePrevPage = () => {
    setCurrentPage((prev) => Math.max(prev - 1, 1))
  }

  const handlePageClick = (page) => {
    setCurrentPage(page)
  }

  const onDragEnd = async (result) => {
    if (!permissions.includes("can change task stage")) {
      toast.error("You do not have permission to change objective stages.")
      return
    }

    const { destination, source, draggableId } = result

    if (!destination) {
      return
    }

    if (destination.droppableId === source.droppableId && destination.index === source.index) {
      return
    }

    if (destination.droppableId === "overdue") {
      toast.error("You cannot move objectives to the Overdue column.")
      return
    }

    if (source.droppableId === "overdue") {
      toast.error("You cannot move objectives out of the Overdue column.")
      return
    }

    const updatedTask = taskList.find((task) => getTaskId(task) === draggableId)
    if (!updatedTask) return

    const newTaskList = taskList.map((task) => {
      if (getTaskId(task) === draggableId) {
        return {
          ...task,
          stage: destination.droppableId,
        }
      }
      return task
    })

    setTaskList(newTaskList)

    try {
      await updateTask({
        ...updatedTask,
        stage: destination.droppableId,
      }).unwrap()
    } catch (error) {
      toast.error("Failed to update objective.")
    }
  }

  const renderTask = (task, index) => {
    const taskId = getTaskId(task)

    // Log individual task data when rendering
    console.log(`Task ${index} data:`, {
      id: taskId,
      title: task?.title,
      kpi: task?.kpi,
      kpiType: task?.kpi?.type,
      unitSymbol: task?.kpi?.unitSymbol,
      unitPosition: task?.kpi?.unitPosition,
      monetaryValue: task?.monetaryValue,
      percentValue: task?.percentValue,
    })

    return (
      <Draggable key={taskId} draggableId={taskId} index={index}>
        {(provided) => (
          <div
            ref={provided.innerRef}
            {...provided.draggableProps}
            {...provided.dragHandleProps}
            className="w-full h-fit bg-white dark:bg-[#1f1f1f] shadow-md p-4 rounded mb-4"
          >
            <div className="w-full flex justify-between">
              <div
                className={clsx("flex flex-1 gap-1 items-center text-sm font-medium", PRIOTITYSTYELS[task?.priority])}
              >
                <span className="text-lg">{ICONS[task?.priority]}</span>
                <span className="uppercase">{task?.priority} Priority</span>
              </div>
              <TaskDialog task={task} branch={branch} myKPIs={myKPIs} />
            </div>
            <div className="flex items-center gap-2">
              <TaskColor className={TASK_TYPE[task.stage]} />
              <h4 className="text-black dark:text-white line-clamp-1">{task?.title}</h4>
            </div>
            <div>
              <span className="text-sm text-gray-600 dark:text-gray-400">{formatDate(new Date(task?.date))}</span>
              <span className="text-sm text-gray-600 dark:text-gray-400 block">{formatValueWithUnit(task)}</span>
            </div>

            <div className="w-full border-t border-gray-200 dark:border-gray-700 my-2" />
            <div className="flex items-center justify-between mb-2">
              <TaskAssets
                activities={task?.activities?.length}
                subTasks={task?.subTasks?.length}
                assets={task?.assets?.length}
              />
              <div className="flex flex-row-reverse">
                {task?.team?.length > 0 &&
                  task?.team?.map((m, index) => (
                    <div
                      key={index}
                      className={clsx(
                        "w-7 h-7 rounded-full text-white flex items-center justify-center text-sm -mr-1",
                        BGS[index % BGS?.length],
                      )}
                    >
                      <UserInfo user={m} />
                    </div>
                  ))}
              </div>
            </div>
            {task?.subTasks?.length > 0 ? (
              <div className="py-4 border-t border-gray-200 dark:border-gray-700">
                <h5 className="text-base line-clamp-1 text-black dark:text-gray-400">{task?.subTasks[0].title}</h5>
                <div className="p-4 space-x-8">
                  <span className="text-sm text-gray-600 dark:text-gray-500">
                    {formatDate(new Date(task?.subTasks[0]?.date))}
                  </span>
                  <span className="bg-green-600/10 px-3 py-1 rounded-full text-green-700 font-medium">
                    {task?.subTasks[0]?.tag}
                  </span>
                </div>
              </div>
            ) : (
              <div className="py-4 border-t border-gray-200 dark:border-gray-700">
                <span className="text-gray-500">No Sub-Objective</span>
              </div>
            )}
            <div className="w-full pb-2"></div>
            <AddSubTask open={open} setOpen={setOpen} id={taskId} />
          </div>
        )}
      </Draggable>
    )
  }

  const renderPageNumbers = () => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
        <button
          key={page}
          onClick={() => handlePageClick(page)}
          className={clsx(
            "w-8 h-8 rounded-full flex items-center justify-center text-sm transition-all duration-200",
            currentPage === page
              ? "bg-blue-600 text-white shadow-md hover:bg-blue-700"
              : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600",
          )}
        >
          {page}
        </button>
      ))
    }

    // Complex pagination with ellipsis
    const pages = []

    // Always show first page
    pages.push(
      <button
        key={1}
        onClick={() => handlePageClick(1)}
        className={clsx(
          "w-8 h-8 rounded-full flex items-center justify-center text-sm transition-all duration-200",
          currentPage === 1
            ? "bg-blue-600 text-white shadow-md hover:bg-blue-700"
            : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600",
        )}
      >
        1
      </button>,
    )

    // Logic for displaying ellipsis and intermediate pages
    if (currentPage > 3) {
      pages.push(
        <span key="ellipsis-1" className="px-1 text-gray-500 dark:text-gray-400">
          ...
        </span>,
      )
    }

    // Pages around current page
    const startPage = Math.max(2, currentPage - 1)
    const endPage = Math.min(totalPages - 1, currentPage + 1)

    for (let i = startPage; i <= endPage; i++) {
      if (i > 1 && i < totalPages) {
        pages.push(
          <button
            key={i}
            onClick={() => handlePageClick(i)}
            className={clsx(
              "w-8 h-8 rounded-full flex items-center justify-center text-sm transition-all duration-200",
              currentPage === i
                ? "bg-blue-600 text-white shadow-md hover:bg-blue-700"
                : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600",
            )}
          >
            {i}
          </button>,
        )
      }
    }

    // Second ellipsis
    if (currentPage < totalPages - 2) {
      pages.push(
        <span key="ellipsis-2" className="px-1 text-gray-500 dark:text-gray-400">
          ...
        </span>,
      )
    }

    // Always show last page
    if (totalPages > 1) {
      pages.push(
        <button
          key={totalPages}
          onClick={() => handlePageClick(totalPages)}
          className={clsx(
            "w-8 h-8 rounded-full flex items-center justify-center text-sm transition-all duration-200",
            currentPage === totalPages
              ? "bg-blue-600 text-white shadow-md hover:bg-blue-700"
              : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600",
          )}
        >
          {totalPages}
        </button>,
      )
    }

    return pages
  }

  const renderMasterPagination = () => {
    if (maxTasks <= TASKS_PER_PAGE) return null

    return (
      <div className="flex flex-col items-center mt-8 mb-6">
        <div className="text-sm text-gray-500 dark:text-gray-400 mb-3">
          Showing page {currentPage} of {totalPages}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrevPage}
            disabled={currentPage === 1}
            className={clsx(
              "w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200",
              currentPage === 1
                ? "bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600 cursor-not-allowed"
                : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 shadow-sm",
            )}
          >
            <FaChevronLeft size={14} />
          </button>

          <div className="flex items-center gap-1 px-2">{renderPageNumbers()}</div>

          <button
            onClick={handleNextPage}
            disabled={currentPage === totalPages}
            className={clsx(
              "w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200",
              currentPage === totalPages
                ? "bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600 cursor-not-allowed"
                : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 shadow-sm",
            )}
          >
            <FaChevronRight size={14} />
          </button>
        </div>
      </div>
    )
  }

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="w-full h-full overflow-x-auto">
        <div className="flex gap-4 min-w-max">
          {columnsToDisplay.map((column) => (
            <Droppable key={column} droppableId={column}>
              {(provided) => (
                <div ref={provided.innerRef} {...provided.droppableProps} className="w-80 flex-shrink-0">
                  <TaskTitle
                    label={`${column.charAt(0).toUpperCase() + column.slice(1)} (${getPercentage(column)}%)`}
                    className={TASK_TYPE[column]}
                  />
                  <div className="mt-4">
                    {groupedTasks[column].length === 0 ? (
                      <div className="text-center py-4 text-gray-500">No Objectives</div>
                    ) : (
                      paginatedTasks[column].map((task, index) => renderTask(task, index))
                    )}
                  </div>
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          ))}
        </div>
        {renderMasterPagination()}
      </div>
    </DragDropContext>
  )
}

export default BoardView
