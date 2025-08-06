"use client"

import { useState, useEffect, useRef } from "react"
import { useGetSingleBranchQuery } from "../redux/slices/api/branchApiSlice"
import { useGetBranchRevsQuery, useUpdateBranchRevMutation } from "../redux/slices/api/branchRevenueApiSlice"
import { toast } from "sonner"
import { useSelector } from "react-redux"
import { createPortal } from "react-dom"

const BranchProgressModal = ({ open, setOpen }) => {
  const [inputRevenue, setInputRevenue] = useState("")
  const [displayedRevenue, setDisplayedRevenue] = useState(0)
  const { user } = useSelector((state) => state.auth)
  const branchId = user.branch
  const modalBodyRef = useRef(null)

  const { data: branch, isLoading: branchLoading } = useGetSingleBranchQuery(branchId)
  const [updateBranchRevenue, { isLoading: isUpdating }] = useUpdateBranchRevMutation()
  const { data: revTargets, isLoading: revTargetsLoading, error: revTargetsError } = useGetBranchRevsQuery()

  const [selectedRevTarget, setSelectedRevTarget] = useState(null)

  useEffect(() => {
    if (revTargets && revTargets.data && selectedRevTarget) {
      const branchTarget = selectedRevTarget.targetBranches.find((tb) => tb.id === branchId)
      if (branchTarget) {
        setDisplayedRevenue(branchTarget.achieved || 0)
      }
    }
  }, [revTargets, selectedRevTarget, branchId])

  const handleInputChange = (value) => {
    const newRevenue = Number.parseFloat(value) || 0
    setInputRevenue(newRevenue)
    const branchTarget = selectedRevTarget.targetBranches.find((tb) => tb.id === branchId)
    setDisplayedRevenue((branchTarget?.achieved || 0) + newRevenue)
  }

  const handleSelectTarget = (event) => {
    const targetId = event.target.value
    const target = revTargets.data.find((rev) => rev._id === targetId)
    setSelectedRevTarget(target)
    const branchTarget = target.targetBranches.find((tb) => tb.id === branchId)
    setDisplayedRevenue(branchTarget?.achieved || 0)
    setInputRevenue("")
  }

  const handleSubmit = async () => {
    if (!selectedRevTarget) {
      toast.error("Please select a target first")
      return
    }

    try {
      await updateBranchRevenue({
        data: {
          userId: user._id,
          revenueId: selectedRevTarget._id,
          branchId: branchId,
          achieved: inputRevenue,
        },
      }).unwrap()

      toast.success("Branch Progress updated successfully")
      setTimeout(() => {
        setOpen(false)
        resetForm()
      }, 2000)
    } catch (error) {
      console.error("Error updating revenue achieved:", error)
      toast.error("Error updating branch progress")
    }
  }

  const resetForm = () => {
    setInputRevenue("")
    setSelectedRevTarget(null)
    setDisplayedRevenue(0)
  }

  const handleClose = () => {
    setOpen(false)
    resetForm()
  }

  const progressPercentage = () => {
    if (!selectedRevTarget) return 0
    const branchTarget = selectedRevTarget.targetBranches.find((tb) => tb.id === branchId)
    if (!branchTarget || branchTarget.target <= 0) return 0
    return Math.min(100, (displayedRevenue / branchTarget.target) * 100)
  }

  // Format numbers with commas as thousand separators
  const formatNumber = (value) => {
    return value.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 })
  }

  // Scroll to top when modal opens
  useEffect(() => {
    if (open && modalBodyRef.current) {
      modalBodyRef.current.scrollTop = 0
    }
  }, [open])

  // Handle ESC key to close
  useEffect(() => {
    const handleEscKey = (event) => {
      if (event.key === "Escape") {
        handleClose()
      }
    }

    if (open) {
      document.addEventListener("keydown", handleEscKey)
    }

    return () => {
      document.removeEventListener("keydown", handleEscKey)
    }
  }, [open])

  // Reset form when modal opens
  useEffect(() => {
    if (open) {
      resetForm()
    }
  }, [open])

  if (!open) return null

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-2 sm:p-4 bg-black/50"
      style={{ margin: 0, top: 0, left: 0, right: 0, bottom: 0 }}
    >
      <div className="flex flex-col w-full max-w-[95%] sm:max-w-[90%] md:max-w-[85%] lg:max-w-[75%] xl:max-w-[70%] h-[95vh] sm:h-[90vh] bg-white rounded-xl shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Update Branch Progress</h2>
              <p className="text-xs sm:text-sm text-gray-600 hidden sm:block">Set revenue achieved for your branch</p>
            </div>
          </div>
          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200" onClick={handleClose}>
            <svg
              className="w-5 h-5 text-gray-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Modal Body - Scrollable */}
        <div
          ref={modalBodyRef}
          className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6"
          style={{ scrollbarWidth: "thin" }}
        >
          {/* Info Banner */}
          <div className="flex items-start gap-3 p-3 sm:p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <p className="text-xs sm:text-sm text-green-800">
              Update your branch's revenue progress by selecting a target and entering the achieved amount. Your
              progress will be calculated automatically and submitted for approval.
            </p>
          </div>

          <div className="space-y-6">
            {/* Target Selection Section */}
            <div className="flex items-center gap-3 mb-4">
              <div className="w-6 h-6 bg-green-100 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 8l2 2 4-4"
                  />
                </svg>
              </div>
              <h3 className="text-base sm:text-lg font-medium text-gray-900">Select Revenue Target</h3>
            </div>

            <div className="space-y-4 pl-0 sm:pl-9">
              <div>
                <label htmlFor="targetRevenue" className="block text-sm font-medium text-gray-700 mb-2">
                  Target Revenue
                </label>
                <div className="relative">
                  <select
                    id="targetRevenue"
                    onChange={handleSelectTarget}
                    value={selectedRevTarget?._id || ""}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 appearance-none bg-white"
                  >
                    <option value="">Select a target</option>
                    {revTargetsLoading ? (
                      <option disabled>Loading targets...</option>
                    ) : revTargetsError ? (
                      <option disabled>Error loading targets</option>
                    ) : revTargets && revTargets.data && revTargets.data.length > 0 ? (
                      revTargets.data.map((rev) => (
                        <option key={rev._id} value={rev._id}>
                          {rev.revenueName} - {formatNumber(rev.totalTarget)}
                        </option>
                      ))
                    ) : (
                      <option disabled>No targets available</option>
                    )}
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                    {revTargetsLoading ? (
                      <svg
                        className="animate-spin h-4 w-4 text-gray-400"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                    ) : (
                      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                      </svg>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Branch Progress Section */}
            {selectedRevTarget && branch && (
              <div className="border-t pt-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-6 h-6 bg-green-100 rounded-lg flex items-center justify-center">
                    <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                      />
                    </svg>
                  </div>
                  <h3 className="text-base sm:text-lg font-medium text-gray-900">{branch.name} Branch Progress</h3>
                </div>

                <div className="space-y-6 pl-0 sm:pl-9">
                  {/* Progress Overview */}
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <p className="text-xs text-gray-500 uppercase font-medium mb-1">Revenue Target</p>
                        <p className="text-lg font-bold text-gray-800">
                          {selectedRevTarget.targetBranches.find((tb) => tb.id === branchId)
                            ? formatNumber(selectedRevTarget.targetBranches.find((tb) => tb.id === branchId).target)
                            : "N/A"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase font-medium mb-1">Revenue Achieved</p>
                        <p className="text-lg font-bold text-green-600">{formatNumber(displayedRevenue)}</p>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <p className="text-sm font-medium text-gray-700">Progress</p>
                        <span className="text-sm font-medium text-green-600">{progressPercentage().toFixed(2)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                          className="bg-gradient-to-r from-green-500 to-green-600 h-3 rounded-full transition-all duration-500 ease-out"
                          style={{ width: `${Math.min(100, progressPercentage())}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Revenue Input */}
                  <div>
                    <label htmlFor="revenue-input" className="block text-sm font-medium text-gray-700 mb-2">
                      Add Revenue Achieved
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
                          />
                        </svg>
                      </div>
                      <input
                        type="number"
                        id="revenue-input"
                        value={inputRevenue || ""}
                        onChange={(e) => handleInputChange(e.target.value)}
                        className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200"
                        placeholder="Enter revenue amount"
                        min="0"
                        step="0.01"
                      />
                    </div>
                    <p className="mt-1 text-xs text-gray-500">
                      Enter the additional revenue amount achieved for this target
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Loading State for Branch Data */}
            {(branchLoading || revTargetsLoading) && !selectedRevTarget && (
              <div className="border-t pt-6">
                <div className="flex justify-center items-center h-32 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex flex-col items-center gap-3">
                    <svg
                      className="animate-spin h-8 w-8 text-green-600"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    <p className="text-gray-600 text-sm">Loading branch data...</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 p-4 sm:p-6 border-t bg-gray-50">
          <button
            type="button"
            onClick={handleClose}
            disabled={isUpdating}
            className="w-full sm:w-auto px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isUpdating || !selectedRevTarget || !inputRevenue}
            className="w-full sm:w-auto px-4 py-2.5 text-sm font-medium text-white bg-green-600 border border-transparent rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2"
          >
            {isUpdating && (
              <svg
                className="animate-spin h-4 w-4 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
            )}
            {isUpdating ? "Updating..." : "Submit Progress"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

export default BranchProgressModal
