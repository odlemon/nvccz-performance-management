"use client"

import { useState, useEffect } from "react"
import { useSelector } from "react-redux"
import { GrInProgress } from "react-icons/gr"
import { MdOutlineDoneAll, MdOutlineMessage, MdCheckCircle } from "react-icons/md"
import { toast } from "sonner"
import { useCreateRequestMutation } from "../redux/slices/api/RequestApiSlice"
import ReviewRequestForm from "./components/review/ReviewRequestForm"
import ReviewRequestStatusBadge from "./ReviewRequestStatusBadge"
import moment from "moment"

const TASKTYPEICON = {
  commented: (
    <div className="w-10 h-10 rounded-full bg-gray-500 flex items-center justify-center text-white shadow-md">
      <MdOutlineMessage />
    </div>
  ),
  completed: (
    <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center text-white shadow-md">
      <MdOutlineDoneAll size={24} />
    </div>
  ),
  "in progress": (
    <div className="w-8 h-8 flex items-center justify-center rounded-full bg-amber-500 text-white shadow-md">
      <GrInProgress size={16} />
    </div>
  ),
}

const Activities = ({
  activity,
  id,
  refetch,
  initialStage,
  kpi,
  monetaryValueAchieved,
  percentValueAchieved,
  monetaryValue,
  percentValue,
  ruleset,
  task,
}) => {
  const [selected, setSelected] = useState(initialStage?.toUpperCase())
  const [text, setText] = useState("")
  const { user } = useSelector((state) => state.auth)
  const [kpiValue, setKpiValue] = useState("")
  const [isValueValid, setIsValueValid] = useState(true)
  const [formErrors, setFormErrors] = useState({
    kpiValue: false,
    text: false,
  })

  // Use the new mutation for creating review requests
  const [createRequest, { isLoading }] = useCreateRequestMutation()

  useEffect(() => {
    console.log("Selected stage:", selected)
  }, [selected])

  const handleKpiValueChange = (e) => {
    const value = Number.parseFloat(e.target.value)
    setKpiValue(e.target.value)
    setFormErrors({ ...formErrors, kpiValue: false })

    if (!e.target.value) {
      setIsValueValid(false)
      return
    }

    // Check if the value exceeds the target based on KPI type
    if (kpi?.type === "Metric" && value > monetaryValue) {
      setIsValueValid(false)
      toast.error("Metric value collected cannot be above Target metric value.")
    } else if (kpi?.type === "Percentage" && value > 100) {
      setIsValueValid(false)
      toast.error("Percentage value collected cannot be above 100%")
    } else {
      setIsValueValid(true)
    }
  }

  const handleTextChange = (e) => {
    setText(e.target.value)
    setFormErrors({ ...formErrors, text: false })
  }

  const handleSubmit = async ({ link, assets, type }) => {
    try {
      const data = {
        link,
        userId: user._id,
        taskId: id,
        type: type || selected?.toLowerCase(),
        activity: text,
        assets: assets,
        ...(kpi?.type === "Metric" ? { monetaryValueAchieved: Number.parseFloat(kpiValue) } : {}),
        ...(kpi?.type === "Percentage" ? { percentValueAchieved: Number.parseFloat(kpiValue) } : {}),
      }

      const res = await createRequest(data).unwrap()
      console.log("Review request response:", res)

      setText("")
      setKpiValue("")
      toast.success("Review request submitted successfully")
      refetch()
    } catch (err) {
      console.log(err)
      toast.error(err?.data?.message || err.error)
    }
  }

  const handleCheckboxChange = (item) => {
    const upperCaseItem = item.toUpperCase()
    setSelected(upperCaseItem)
  }

  const Card = ({ item, isConnected }) => {
    const hasApprovalData = item?.approver || item?.approvedDate

    return (
      <div className="flex space-x-4 group">
        <div className="flex flex-col items-center flex-shrink-0">
          <div className="relative">
            {TASKTYPEICON[item?.type]}
            {hasApprovalData && (
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full flex items-center justify-center">
                <MdCheckCircle className="w-3 h-3 text-white" />
              </div>
            )}
          </div>
          {isConnected && (
            <div className="h-full flex items-center mt-2">
              <div className="w-0.5 bg-gradient-to-b from-emerald-200 to-emerald-100 h-full"></div>
            </div>
          )}
        </div>

        <div className="flex-1 mb-8">
          {/* Main Card Container */}
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-emerald-50 to-green-50 px-4 py-3 border-b border-emerald-100">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div className="flex items-center gap-3">
                  <p className="font-semibold text-gray-900">{item?.by?.name}</p>
                  <span className="capitalize px-2 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-medium">
                    {item?.type}
                  </span>
                </div>
                <span className="text-sm text-gray-500">{moment(item?.date).fromNow()}</span>
              </div>
            </div>

            {/* Content */}
            <div className="p-4 space-y-4">
              {/* Activity Description */}
              <div className="bg-gray-50 rounded-lg p-3 border-l-4 border-emerald-400">
                <p className="text-gray-800 leading-relaxed">{item?.activity}</p>
              </div>

              {/* KPI Information */}
              {kpi?.type === "Metric" && (
                <div className="bg-emerald-50 rounded-lg p-4 border border-emerald-200">
                  <h6 className="text-sm font-semibold text-emerald-800 mb-3">Metric Progress</h6>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-emerald-600">{monetaryValue?.toFixed(2)}</div>
                      <div className="text-xs text-emerald-700 font-medium">Target</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-emerald-600">
                        {(monetaryValue - monetaryValueAchieved).toFixed(2)}
                      </div>
                      <div className="text-xs text-emerald-700 font-medium">Remaining</div>
                    </div>
                  </div>
                </div>
              )}

              {kpi?.type === "Percentage" && (
                <div className="bg-emerald-50 rounded-lg p-4 border border-emerald-200 hidden">
                  <h6 className="text-sm font-semibold text-emerald-800 mb-3">Percentage Progress</h6>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-emerald-600">{percentValue?.toFixed(2)}%</div>
                      <div className="text-xs text-emerald-700 font-medium">Target</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-emerald-600">
                        {(percentValue - percentValueAchieved).toFixed(2)}%
                      </div>
                      <div className="text-xs text-emerald-700 font-medium">Remaining</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Bottom Row - KPI Achievement and Approval */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* KPI Achievement */}
                {kpi && (
                  <div className="bg-white border-2 border-emerald-100 rounded-lg p-3 hover:border-emerald-200 transition-colors">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
                          {kpi.type === "Percentage" ? "Achieved" : "Collected"}
                        </div>
                        {kpi.type === "Metric" ? (
                          <div className="text-xl font-bold text-emerald-600">
                            {item?.collectedMonetary !== undefined ? item.collectedMonetary.toFixed(2) : "N/A"}
                          </div>
                        ) : (
                          <div className="text-xl font-bold text-emerald-600">
                            {item?.collectedPercent !== undefined ? item.collectedPercent.toFixed(2) + "%" : "N/A"}
                          </div>
                        )}
                      </div>
                      <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                        <MdOutlineDoneAll className="w-5 h-5 text-emerald-600" />
                      </div>
                    </div>
                  </div>
                )}

                {/* Approval Information */}
                <div className="bg-white border-2 border-emerald-100 rounded-lg p-3 hover:border-emerald-200 transition-colors">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
                          Approved By
                        </div>
                        <div className="text-sm font-semibold text-gray-800">{item?.approver || "N/A"}</div>
                      </div>
                      <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                        <MdCheckCircle className="w-4 h-4 text-emerald-600" />
                      </div>
                    </div>
                    <div className="pt-1 border-t border-gray-100">
                      <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
                        Approval Date
                      </div>
                      <div className="text-sm font-semibold text-gray-800">
                        {item?.approvedDate ? moment(item.approvedDate).format("MMM DD, YYYY") : "N/A"}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full min-h-screen bg-white shadow rounded-md overflow-y-auto">
      {/* Responsive layout with better breakpoints for tablets */}
      <div className="flex flex-col lg:flex-row">
        {/* Activities Section - Adjusted for better tablet display */}
        <div className="w-full lg:w-3/5 px-4 sm:px-6 md:px-8 py-6 sm:py-8">
          <div className="mb-6 sm:mb-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-1 h-8 bg-gradient-to-b from-emerald-500 to-emerald-400 rounded-full"></div>
              <h4 className="text-gray-900 font-bold text-2xl">Activities Timeline</h4>
            </div>
            <p className="text-gray-600 ml-7">Track progress and approvals for this objective</p>
          </div>

          {/* Display review request status if available */}
          {task?.reviewRequest && <ReviewRequestStatusBadge reviewRequest={task.reviewRequest} />}

          {kpi?.type === "Percentage" && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                <span className="font-semibold text-emerald-900">Target Percentage Value:</span>
                <span className="text-emerald-700 font-bold text-lg">
                  {ruleset ? `${ruleset} ` : ""}
                  {percentValue?.toFixed(2)}%
                </span>
              </div>
            </div>
          )}

          <div className="space-y-6">
            {activity?.map((item, index) => (
              <Card key={item.id || item._id} item={item} isConnected={index < activity?.length - 1} />
            ))}
          </div>
        </div>

        {/* Review Request Form Section - Sticky form on desktop */}
        <div className="w-full lg:w-2/5 px-4 sm:px-6 md:px-8 py-6 sm:py-8 bg-gray-50 lg:bg-white">
          <div className="max-w-md mx-auto lg:max-w-none lg:mx-0 lg:sticky lg:top-6 lg:max-h-screen lg:overflow-y-auto">
            <ReviewRequestForm
              kpi={kpi}
              kpiValue={kpiValue}
              setKpiValue={setKpiValue}
              text={text}
              setText={setText}
              formErrors={formErrors}
              setFormErrors={setFormErrors}
              isValueValid={isValueValid}
              handleKpiValueChange={handleKpiValueChange}
              handleTextChange={handleTextChange}
              isLoading={isLoading}
              onSubmit={handleSubmit}
              selected={selected}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default Activities
