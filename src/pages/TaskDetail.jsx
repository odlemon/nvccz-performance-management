"use client"

import clsx from "clsx"
import { useState, useEffect } from "react"
import { FaTasks, FaUsers, FaChartLine } from "react-icons/fa"
import {
  MdKeyboardArrowDown,
  MdKeyboardArrowUp,
  MdKeyboardDoubleArrowUp,
  MdOutlineMessage,
  MdCalendarToday,
  MdAttachment,
  MdTrendingUp,
} from "react-icons/md"
import { RxActivityLog } from "react-icons/rx"
import { useParams } from "react-router-dom"
import { Loading, Tabs } from "../components"
import { TaskColor } from "../components/tasks"
import { useGetSingleTaskQuery } from "../redux/slices/api/taskApiSlice"
import { PRIOTITYSTYELS, TASK_TYPE, getInitials } from "../utils"
import Activities from "./Activities"

const ICONS = {
  high: <MdKeyboardDoubleArrowUp />,
  medium: <MdKeyboardArrowUp />,
  low: <MdKeyboardArrowDown />,
}

const bgColor = {
  high: "bg-red-100 border-red-200",
  medium: "bg-yellow-100 border-yellow-200",
  low: "bg-blue-100 border-blue-200",
}

const TABS = [
  { title: "Objective Detail", icon: <FaTasks /> },
  { title: "Activities/Timeline", icon: <RxActivityLog /> },
]

// Helper function to format values with unit symbols
const formatValueWithUnit = (task, value, isPercentage = false) => {
  if (!task || value === undefined || value === null) return ""

  // For Percentage type KPIs
  if (isPercentage) {
    const formattedValue = `${task?.ruleset ? task.ruleset + " " : ""}${value?.toFixed(2)}`

    // Check if KPI has unit symbol
    if (task?.kpi?.unitSymbol) {
      if (task?.kpi?.unitPosition === "prefix") {
        return `${task.kpi.unitSymbol}${formattedValue}`
      } else {
        return `${formattedValue}${task.kpi.unitSymbol}`
      }
    }

    // Default to % for percentage types
    return `${formattedValue}%`
  }
  // For Metric type KPIs
  else {
    const formattedValue = value?.toFixed(2)

    // Check if KPI has unit symbol and position
    if (task?.kpi?.unitSymbol) {
      if (task?.kpi?.unitPosition === "prefix") {
        return `${task.kpi.unitSymbol}${formattedValue}`
      } else {
        return `${formattedValue}${task.kpi.unitSymbol}`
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
        return `$${formattedValue}`
      }
    }

    // No unit symbol, just show the value
    return formattedValue
  }
}

const TaskDetail = () => {
  const { id } = useParams()
  const { data, isLoading, refetch } = useGetSingleTaskQuery(id)

  const [selected, setSelected] = useState(0)
  const task = data?.task

  useEffect(() => {
    console.log("Task data:", task)

    // Log KPI unit information if available
    if (task?.kpi) {
      console.log("KPI details:", {
        name: task.kpi.name,
        type: task.kpi.type,
        unitSymbol: task.kpi.unitSymbol,
        unitPosition: task.kpi.unitPosition,
      })
    }
  }, [task])

  const handleTabChange = (index) => {
    setSelected(index)
    console.log("Selected tab changed to:", index)
  }

  return isLoading ? (
    <div className="py-10">
      <Loading />
    </div>
  ) : (
    <div className="w-full flex flex-col gap-6 mb-4 overflow-y-hidden">
      {/* Header Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sm:p-8">
        <div className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <h1 className="text-2xl sm:text-3xl text-gray-900 font-bold leading-tight">{task?.title}</h1>
              {task?.description && (
                <p className="text-gray-600 text-base sm:text-lg mt-3 leading-relaxed">{task.description}</p>
              )}
            </div>
          </div>

          {/* Status Badges */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <div
              className={clsx(
                "flex gap-2 items-center text-sm font-semibold px-4 py-2 rounded-full border",
                PRIOTITYSTYELS[task?.priority],
                bgColor[task?.priority],
              )}
            >
              <span className="text-lg">{ICONS[task?.priority]}</span>
              <span className="uppercase">{task?.priority} Priority</span>
            </div>

            <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 border border-emerald-200 rounded-full">
              <TaskColor className={TASK_TYPE[task?.stage]} />
              <span className="text-emerald-800 uppercase font-semibold text-sm">{task?.stage}</span>
            </div>

            <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 border border-gray-200 rounded-full">
              <MdCalendarToday className="w-4 h-4 text-gray-600" />
              <span className="text-gray-700 text-sm font-medium">
                Created {new Date(task?.date).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
      </div>

      <Tabs tabs={TABS} setSelected={handleTabChange}>
        {selected === 0 ? (
          <div className="w-full bg-white shadow-sm rounded-xl border border-gray-200 overflow-hidden">
            <div className="p-6 sm:p-8">
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 xl:gap-12">
                {/* Left Column */}
                <div className="space-y-8">
                  {/* KPI Information */}
                  {task?.kpi?.name && (
                    <div className="bg-gradient-to-r from-emerald-50 to-green-50 rounded-xl p-6 border border-emerald-200">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-emerald-500 rounded-lg flex items-center justify-center">
                          <FaChartLine className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-emerald-900">Key Performance Indicator</h3>
                          <p className="text-emerald-700 text-sm">Track your progress metrics</p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="text-gray-900 font-semibold text-lg">{task.kpi.name}</span>
                          {task?.kpi?.unitSymbol && (
                            <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-sm font-medium">
                              Unit: {task.kpi.unitSymbol}
                            </span>
                          )}
                        </div>

                        {task?.kpi?.type === "Metric" && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="bg-white rounded-lg p-4 border border-emerald-200">
                              <div className="text-center">
                                <div className="text-2xl font-bold text-emerald-600">
                                  {formatValueWithUnit(task, task?.monetaryValue)}
                                </div>
                                <div className="text-sm text-emerald-700 font-medium">Target Value</div>
                              </div>
                            </div>
                            {task?.monetaryValueAchieved > 0 && (
                              <div className="bg-white rounded-lg p-4 border border-emerald-200">
                                <div className="text-center">
                                  <div className="text-2xl font-bold text-blue-600">
                                    {formatValueWithUnit(task, task?.monetaryValueAchieved)}
                                  </div>
                                  <div className="text-sm text-blue-700 font-medium">
                                    Achieved ({((task.monetaryValueAchieved / task.monetaryValue) * 100).toFixed(1)}%)
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {task?.kpi?.type === "Percentage" && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="bg-white rounded-lg p-4 border border-emerald-200">
                              <div className="text-center">
                                <div className="text-2xl font-bold text-emerald-600">
                                  {formatValueWithUnit(task, task?.percentValue, true)}
                                </div>
                                <div className="text-sm text-emerald-700 font-medium">Target Percentage</div>
                              </div>
                            </div>
                            {task?.percentValueAchieved > 0 && (
                              <div className="bg-white rounded-lg p-4 border border-emerald-200">
                                <div className="text-center">
                                  <div className="text-2xl font-bold text-blue-600">
                                    {formatValueWithUnit(task, task?.percentValueAchieved, true)}
                                  </div>
                                  <div className="text-sm text-blue-700 font-medium">
                                    Achieved ({((task.percentValueAchieved / task.percentValue) * 100).toFixed(1)}%)
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Team Section */}
                  <div className="bg-white rounded-xl p-6 border border-gray-200">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                        <FaUsers className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">Team Members</h3>
                        <p className="text-gray-600 text-sm">People working on this objective</p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      {task?.team?.map((m, index) => (
                        <div
                          key={index + m?._id}
                          className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                        >
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-lg font-bold text-white shadow-md">
                            {getInitials(m.name)}
                          </div>
                          <div>
                            <p className="text-gray-900 font-semibold">{m.name}</p>
                            <p className="text-gray-600 text-sm">Team Member</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Column */}
                <div className="space-y-8">
                  {/* Sub-Objectives */}
                  <div className="bg-white rounded-xl p-6 border border-gray-200">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center">
                        <FaTasks className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">Sub-Objectives</h3>
                        <p className="text-gray-600 text-sm">Breakdown of main objective</p>
                      </div>
                    </div>
                    <div className="space-y-4">
                      {task?.subTasks?.length > 0 ? (
                        task.subTasks.map((item, index) => (
                          <div
                            key={index + item?.id}
                            className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg p-4 border border-gray-200 hover:shadow-md transition-all"
                          >
                            <h4 className="font-semibold text-gray-900 mb-2">{item?.title}</h4>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <MdCalendarToday className="w-4 h-4" />
                              <span>Created: {new Date(item?.date).toLocaleDateString()}</span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-8 text-gray-500">
                          <FaTasks className="w-12 h-12 mx-auto mb-3 opacity-50" />
                          <p>No sub-objectives defined</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Assets */}
                  <div className="bg-white rounded-xl p-6 border border-gray-200">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center">
                        <MdAttachment className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">Assets & Files</h3>
                        <p className="text-gray-600 text-sm">Supporting documents and media</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {task?.assets?.length > 0 ? (
                        task.assets.map((el, index) => (
                          <div key={index} className="relative group">
                            {el.includes(".pdf") ? (
                              <a
                                href={el}
                                target="_blank"
                                className="flex flex-col items-center justify-center w-full h-32 bg-gradient-to-br from-red-50 to-red-100 rounded-lg border-2 border-dashed border-red-200 hover:border-red-300 transition-all group-hover:shadow-md"
                                rel="noopener noreferrer"
                              >
                                <MdOutlineMessage className="text-red-500 mb-2" size={32} />
                                <span className="text-red-700 font-medium text-sm">PDF Document</span>
                              </a>
                            ) : (
                              <div className="relative overflow-hidden rounded-lg border border-gray-200 group-hover:shadow-lg transition-all">
                                <img
                                  src={el || "/placeholder.svg"}
                                  alt={`Asset ${index}`}
                                  className="w-full h-32 sm:h-40 object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300 flex items-center justify-center">
                                  <span className="text-white opacity-0 group-hover:opacity-100 transition-opacity font-medium">
                                    View Image
                                  </span>
                                </div>
                              </div>
                            )}
                          </div>
                        ))
                      ) : (
                        <div className="col-span-full text-center py-8 text-gray-500">
                          <MdAttachment className="w-12 h-12 mx-auto mb-3 opacity-50" />
                          <p>No assets uploaded</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <Activities
            activity={task?.activities}
            id={task?._id}
            refetch={refetch}
            initialStage={task?.stage}
            kpi={task?.kpi}
            monetaryValueAchieved={task?.monetaryValueAchieved}
            percentValueAchieved={task?.percentValueAchieved}
            monetaryValue={task?.monetaryValue}
            percentValue={task?.percentValue}
            ruleset={task?.ruleset}
            task={task}
          />
        )}
      </Tabs>
    </div>
  )
}

export default TaskDetail
