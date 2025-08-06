"use client"

import { useState, useEffect, useRef } from "react"
import { useGetBranchesQuery } from "../redux/slices/api/branchApiSlice"
import { useSetRevenueMutation } from "../redux/slices/api/revenueApiSlice"
import { toast } from "sonner"
import { BarChart2, Calendar, Building, DollarSign, X, Info, Loader2, AlertTriangle, CheckCircle } from "lucide-react"

const RevenueTargetModal = ({ open, setOpen }) => {
  const [revenueName, setRevenueName] = useState("")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [totalTarget, setTotalTarget] = useState(0)
  const [branchTargets, setBranchTargets] = useState({})
  const [highlightDistribution, setHighlightDistribution] = useState(false)
  const [setRevenue, { isLoading: isCreating }] = useSetRevenueMutation()
  const { data: branches, isLoading: branchesLoading } = useGetBranchesQuery()
  const modalRef = useRef(null)
  const formRef = useRef(null)

  useEffect(() => {
    if (branches) {
      const initialBranchTargets = branches.reduce((acc, branch) => {
        acc[branch._id] = ""
        return acc
      }, {})
      setBranchTargets(initialBranchTargets)
    }
  }, [branches])

  // Handle click outside to close
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (modalRef.current && !modalRef.current.contains(event.target)) {
        handleClose()
      }
    }

    if (open) {
      document.addEventListener("mousedown", handleClickOutside)
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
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

  const handleSubmit = async (e) => {
    e.preventDefault()
    const target = Number.parseFloat(totalTarget)
    if (isNaN(target) || target <= 0) {
      toast.error("Please enter a valid total target")
      return
    }

    if (!revenueName || !startDate || !endDate) {
      toast.error("Please fill out all required fields")
      return
    }

    if (endDate < startDate) {
      toast.error("End date cannot be before start date")
      return
    }

    const totalDistributed = Object.values(branchTargets).reduce(
      (sum, value) => sum + (Number.parseFloat(value) || 0),
      0,
    )

    if (Math.abs(totalDistributed - target) > 0.01) {
      toast.error("The sum of branch targets must equal the total target")
      setHighlightDistribution(true)
      setTimeout(() => setHighlightDistribution(false), 2000)
      return
    }

    // Prepare the branchTargets as an array of { id, target } objects
    const formattedBranchTargets = Object.entries(branchTargets).map(([id, value]) => ({
      id,
      target: Number.parseFloat(value) || 0,
    }))

    try {
      // Create new revenue
      await setRevenue({
        revenueName,
        startDate,
        endDate,
        totalTarget: target,
        targetBranches: formattedBranchTargets,
      }).unwrap()

      toast.success("Revenue target set successfully")
      handleClose()

      // Reload the page after a short delay
      setTimeout(() => {
        window.location.reload()
      }, 500)
    } catch (error) {
      toast.error(error?.data?.message || "Error setting revenue targets")
    }
  }

  const resetForm = () => {
    setRevenueName("")
    setStartDate("")
    setEndDate("")
    setTotalTarget(0)
    if (branches) {
      const initialBranchTargets = branches.reduce((acc, branch) => {
        acc[branch._id] = ""
        return acc
      }, {})
      setBranchTargets(initialBranchTargets)
    } else {
      setBranchTargets({})
    }
    setHighlightDistribution(false)
  }

  const handleBranchTargetChange = (branchId, value) => {
    const newValue = value === "" ? "" : Number.parseFloat(value)

    // Calculate the current total excluding the selected branch
    const currentTotal = Object.entries(branchTargets).reduce(
      (sum, [id, val]) => sum + (id === branchId ? 0 : Number.parseFloat(val) || 0),
      0,
    )

    const remainingTarget = Number.parseFloat(totalTarget) - currentTotal

    setBranchTargets((prev) => ({
      ...prev,
      [branchId]: newValue > remainingTarget ? remainingTarget.toString() : value,
    }))
  }

  const remainingTarget = () => {
    if (!branchTargets) return 0
    const distributed = Object.values(branchTargets).reduce((sum, value) => sum + (Number.parseFloat(value) || 0), 0)
    return Math.max(0, Number.parseFloat(totalTarget || 0) - distributed)
  }

  const distributionPercentage = () => {
    if (!totalTarget || Number.parseFloat(totalTarget) === 0) return 0
    const distributed = Object.values(branchTargets).reduce((sum, value) => sum + (Number.parseFloat(value) || 0), 0)
    return Math.min(100, (distributed / Number.parseFloat(totalTarget)) * 100)
  }

  const handleClose = () => {
    setOpen(false)
    resetForm()
  }

  const quickFillRemaining = (branchId) => {
    const remaining = remainingTarget()
    if (remaining > 0) {
      setBranchTargets((prev) => ({
        ...prev,
        [branchId]: (Number.parseFloat(prev[branchId] || 0) + remaining).toString(),
      }))
      toast.success("Remaining amount assigned")
    } else {
      toast.info("No remaining amount to assign")
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm transition-all duration-300">
      <div
        ref={modalRef}
        className="flex flex-col w-full max-w-[90%] md:max-w-[85%] lg:max-w-[75%] h-[90vh] bg-white rounded-xl shadow-2xl overflow-hidden transform transition-all duration-300 animate-fadeIn"
      >
        {/* Modal Header */}
        <div className="flex justify-between items-center p-4 sm:p-5 bg-gradient-to-r from-green-500/10 to-green-400/20 border-b sticky top-0 z-10">
          <h2 className="text-xl font-bold text-gray-900 flex items-center">
            <div className="w-9 h-9 rounded-full bg-gradient-to-r from-green-500/20 to-green-400/20 flex items-center justify-center mr-3">
              <BarChart2 className="text-green-500 w-5 h-5" />
            </div>
            Set Revenue Target
          </h2>

          <button
            type="button"
            className="text-gray-500 hover:text-gray-700 transition-colors p-2 rounded-full hover:bg-white/50"
            onClick={handleClose}
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body - Scrollable */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6" style={{ scrollbarWidth: "thin" }}>
          <form ref={formRef} id="revenue-form" onSubmit={handleSubmit}>
            {/* Basic Information Section */}
            <div className="bg-white p-4 sm:p-6 rounded-xl border border-gray-200 shadow-sm space-y-5 mb-8 transition-all duration-300 hover:border-green-300 hover:shadow">
              <div className="flex items-center mb-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-green-500/20 to-green-400/20 flex items-center justify-center mr-3">
                  <Info className="text-green-500 w-4 h-4" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800">Basic Information</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-4">
                <div className="relative group">
                  <label
                    htmlFor="revenueName"
                    className="block text-sm font-medium text-gray-700 mb-1 group-hover:text-green-600 transition-colors"
                  >
                    Target Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="revenueName"
                    type="text"
                    placeholder="Enter target name (e.g., Q2 Sales Goal)"
                    value={revenueName}
                    onChange={(e) => setRevenueName(e.target.value)}
                    className="w-full px-3 py-2 sm:px-4 sm:py-3 rounded-lg border border-gray-300 focus:ring-green-500 focus:border-transparent focus:outline-none focus:ring-2 transition-all duration-200 group-hover:border-green-300"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="relative group">
                    <label
                      htmlFor="startDate"
                      className="block text-sm font-medium text-gray-700 mb-1 group-hover:text-green-600 transition-colors"
                    >
                      Start Date <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                        <Calendar className="w-5 h-5 text-gray-400 group-hover:text-green-500 transition-colors" />
                      </div>
                      <input
                        id="startDate"
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full pl-10 pr-3 py-2 sm:pr-4 sm:py-3 rounded-lg border border-gray-300 focus:ring-green-500 focus:border-transparent focus:outline-none focus:ring-2 transition-all duration-200 group-hover:border-green-300"
                        required
                      />
                    </div>
                  </div>

                  <div className="relative group">
                    <label
                      htmlFor="endDate"
                      className="block text-sm font-medium text-gray-700 mb-1 group-hover:text-green-600 transition-colors"
                    >
                      End Date <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                        <Calendar className="w-5 h-5 text-gray-400 group-hover:text-green-500 transition-colors" />
                      </div>
                      <input
                        id="endDate"
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full pl-10 pr-3 py-2 sm:pr-4 sm:py-3 rounded-lg border border-gray-300 focus:ring-green-500 focus:border-transparent focus:outline-none focus:ring-2 transition-all duration-200 group-hover:border-green-300"
                        required
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="relative group bg-gradient-to-r from-green-500/5 to-green-400/5 p-4 rounded-lg">
                <label
                  htmlFor="totalTarget"
                  className="block text-sm font-medium text-gray-700 mb-1 group-hover:text-green-600 transition-colors"
                >
                  Organization Target <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <DollarSign className="w-5 h-5 text-green-500" />
                  </div>
                  <input
                    id="totalTarget"
                    type="number"
                    placeholder="Enter total target amount"
                    value={totalTarget}
                    onChange={(e) => setTotalTarget(e.target.value)}
                    className="w-full pl-10 pr-3 py-3 sm:py-4 rounded-lg border border-gray-300 focus:ring-green-500 focus:border-transparent focus:outline-none focus:ring-2 transition-all duration-200 text-lg font-medium shadow-sm group-hover:border-green-300 group-hover:shadow"
                    required
                    min="0"
                    step="0.01"
                  />
                </div>
                {Number.parseFloat(totalTarget) > 0 && (
                  <p className="mt-2 text-sm text-gray-500 flex items-center">
                    <Info className="w-4 h-4 mr-1 text-green-500" />
                    This amount will be distributed across your branches.
                  </p>
                )}
              </div>
            </div>

            {/* Branch Distribution Section */}
            <div
              className={`bg-white p-4 sm:p-6 rounded-xl border transition-all duration-300 shadow-sm mb-8 hover:shadow ${
                highlightDistribution
                  ? "border-amber-400 shadow-amber-100 animate-pulse"
                  : "border-gray-200 hover:border-green-300"
              }`}
            >
              <div className="flex items-center mb-4">
                <div className="w-9 h-9 rounded-full bg-gradient-to-r from-green-500/20 to-green-400/20 flex items-center justify-center mr-3">
                  <Building className="text-green-500 w-5 h-5" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800">Branch Distribution</h3>
              </div>

              {/* Distribution Progress */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700">Distribution Progress</span>
                  <span
                    className={`text-sm font-medium ${distributionPercentage() === 100 ? "text-green-600" : "text-gray-700"}`}
                  >
                    {distributionPercentage().toFixed(0)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-green-500 to-green-400 h-2.5 rounded-full transition-all duration-500"
                    style={{ width: `${distributionPercentage()}%` }}
                  ></div>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <span className="text-sm text-gray-500">Remaining: ${remainingTarget().toFixed(2)}</span>
                  <span className="text-sm text-gray-500">
                    Total: ${(Number.parseFloat(totalTarget) || 0).toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Info Box */}
              <div className="bg-gradient-to-r from-green-500/10 to-green-400/10 p-3 sm:p-4 rounded-lg mb-5 flex items-start">
                <Info className="text-green-500 mt-0.5 mr-2 flex-shrink-0 w-5 h-5" />
                <div className="text-sm text-gray-700">
                  <p>Distribute the total target amount across your branches.</p>
                  <p className="mt-1 text-xs">
                    The sum of all branch targets must equal the total organization target.
                  </p>
                </div>
              </div>

              {/* Branch List */}
              {branchesLoading ? (
                <div className="flex items-center justify-center p-8">
                  <Loader2 className="w-8 h-8 text-green-500 animate-spin mr-2" />
                  <span className="text-gray-600">Loading branches...</span>
                </div>
              ) : (
                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2" style={{ scrollbarWidth: "thin" }}>
                  {Array.isArray(branches) && branches.length > 0 ? (
                    branches.map((branch) => (
                      <div
                        key={branch._id}
                        className="p-4 rounded-lg border border-gray-200 hover:border-green-300 transition-all duration-200 bg-white shadow-sm hover:shadow group"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                          <div className="sm:w-1/2 flex items-center">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-r from-green-500/20 to-green-400/20 flex items-center justify-center mr-3 group-hover:from-green-500/30 group-hover:to-green-400/30 transition-all duration-200">
                              <Building className="text-green-500 w-4 h-4" />
                            </div>
                            <label htmlFor={`branch-${branch._id}`} className="font-medium text-gray-800">
                              {branch.name}
                            </label>
                          </div>
                          <div className="sm:w-1/2 relative flex">
                            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                              <DollarSign className="w-5 h-5 text-gray-400" />
                            </div>
                            <input
                              type="number"
                              id={`branch-${branch._id}`}
                              value={branchTargets[branch._id] || ""}
                              onChange={(e) => handleBranchTargetChange(branch._id, e.target.value)}
                              className="w-full pl-10 pr-3 py-2 sm:py-3 rounded-lg border border-gray-300 focus:ring-green-500 focus:border-transparent focus:outline-none focus:ring-2 transition-all duration-200 group-hover:border-green-300"
                              placeholder="0.00"
                              min="0"
                              step="0.01"
                            />
                            {remainingTarget() > 0 && (
                              <button
                                type="button"
                                onClick={() => quickFillRemaining(branch._id)}
                                className="hidden sm:flex items-center justify-center px-3 py-2 sm:py-3 bg-green-100 text-green-600 hover:bg-green-200 border border-green-300 rounded-r-lg transition-colors whitespace-nowrap text-xs sm:text-sm ml-[-1px]"
                                title="Assign remaining amount to this branch"
                              >
                                Add Remaining
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-6 text-center bg-gray-50 rounded-lg border border-gray-200">
                      <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto mb-3" />
                      <p className="text-gray-600">No branches available</p>
                      <p className="text-sm text-gray-500 mt-1">Please add branches to your organization first.</p>
                    </div>
                  )}
                </div>
              )}

              {/* Distribution Status */}
              {Number.parseFloat(totalTarget) > 0 && (
                <div
                  className={`mt-6 p-4 rounded-lg flex items-start transition-all duration-300 ${
                    Math.abs(remainingTarget()) < 0.01
                      ? "bg-green-50 border border-green-200"
                      : "bg-amber-50 border border-amber-200"
                  }`}
                >
                  {Math.abs(remainingTarget()) < 0.01 ? (
                    <>
                      <CheckCircle className="text-green-500 mt-0.5 mr-2 flex-shrink-0 w-5 h-5" />
                      <p className="text-sm text-green-700">
                        Perfect! Your branch distribution equals the total target amount.
                      </p>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="text-amber-500 mt-0.5 mr-2 flex-shrink-0 w-5 h-5" />
                      <p className="text-sm text-amber-700">
                        The sum of branch targets must equal the total target amount.
                        <br />
                        <span className="font-medium">Remaining: ${remainingTarget().toFixed(2)}</span>
                      </p>
                    </>
                  )}
                </div>
              )}
            </div>
          </form>
        </div>

        {/* Modal Footer */}
        <div className="border-t border-gray-200 p-4 sm:p-5 bg-gray-50 sticky bottom-0">
          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={handleClose}
              className="px-3 py-2 text-sm border border-gray-300 rounded-lg text-gray-700 bg-white hover:bg-gray-50 transition-all duration-200 font-medium"
              disabled={isCreating}
            >
              Cancel
            </button>

            <button
              type="submit"
              form="revenue-form"
              className="px-3 py-2 text-sm bg-gradient-to-r from-green-500 to-green-400 hover:from-green-600 hover:to-green-500 focus:ring-green-500/50 focus:outline-none focus:ring-2 focus:ring-offset-2 text-white font-medium rounded-lg transition-all duration-200 flex items-center justify-center shadow-sm hover:shadow min-w-[100px] sm:min-w-[120px]"
              disabled={isCreating}
            >
              {isCreating ? (
                <>
                  <Loader2 className="animate-spin h-4 w-4 mr-1.5" />
                  <span>Setting...</span>
                </>
              ) : (
                "Set Target"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RevenueTargetModal
