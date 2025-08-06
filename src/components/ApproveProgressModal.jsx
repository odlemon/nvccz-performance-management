"use client"

import { useState, useEffect, useRef } from "react"
import { useGetRequestsQuery, useApproveRevMutation } from "../redux/slices/api/branchRevenueApiSlice"
import { useSelector } from "react-redux"
import { toast } from "sonner"
import { CheckCircle, XCircle, Search, User, Target, DollarSign } from "lucide-react"
import { createPortal } from "react-dom"

const ProgressRequestsModal = ({ open, setOpen }) => {
  const { user } = useSelector((state) => state.auth)
  const { data: progressRequests = [], isLoading, refetch } = useGetRequestsQuery()
  const [approveRequest] = useApproveRevMutation()
  const [searchTerm, setSearchTerm] = useState("")
  const [processingId, setProcessingId] = useState(null)
  const [processingType, setProcessingType] = useState(null) // 'approve' or 'reject'
  const modalBodyRef = useRef(null)

  // Format numbers with commas as thousand separators
  const formatNumber = (value) => {
    return value.toLocaleString()
  }

  // Filter requests based on search term
  const filteredRequests =
    progressRequests?.data?.filter(
      (request) =>
        !searchTerm ||
        request.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.targetName?.toLowerCase().includes(searchTerm.toLowerCase()),
    ) || []

  const handleClose = () => {
    setOpen(false)
  }

  const handleApprove = async (request) => {
    setProcessingId(request._id)
    setProcessingType("approve")
    try {
      await approveRequest({
        revenueId: request.revenueId,
        data: {
          branchId: request.branchId,
          revenueId: request.revenueId,
          achieved: request.achieved,
          status: "accepted",
          requestId: request._id,
        },
      }).unwrap()

      toast.success("Request approved successfully")
      refetch()
    } catch (error) {
      console.error("Error approving request:", error)
      toast.error("Failed to approve request")
    } finally {
      setTimeout(() => {
        setProcessingId(null)
        setProcessingType(null)
      }, 500) // Keep the success state visible briefly
    }
  }

  const handleReject = async (request) => {
    setProcessingId(request._id)
    setProcessingType("reject")
    try {
      await approveRequest({
        revenueId: request.revenueId,
        data: {
          branchId: request.branchId,
          revenueId: request.revenueId,
          achieved: request.achieved,
          status: "rejected",
          requestId: request._id,
        },
      }).unwrap()
      toast.success("Request rejected successfully")
      refetch()
    } catch (error) {
      toast.error("Failed to reject request")
    } finally {
      setTimeout(() => {
        setProcessingId(null)
        setProcessingType(null)
      }, 500) // Keep the success state visible briefly
    }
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

  if (!open) return null

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-2 sm:p-4 bg-black/50"
      style={{ margin: 0, top: 0, left: 0, right: 0, bottom: 0 }}
    >
      <div className="flex flex-col w-full max-w-[95%] sm:max-w-[90%] md:max-w-[85%] lg:max-w-[80%] xl:max-w-[75%] h-[95vh] sm:h-[90vh] bg-white rounded-xl shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
                />
              </svg>
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Progress Requests</h2>
              <p className="text-xs sm:text-sm text-gray-600 hidden sm:block">Review and manage progress requests</p>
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
              Review progress requests from team members. Approve or reject requests based on the achieved values and
              target requirements. Use the search function to quickly find specific requests.
            </p>
          </div>

          <div className="space-y-6">
            {/* Search Section */}
            <div className="flex items-center gap-3 mb-4">
              <div className="w-6 h-6 bg-green-100 rounded-lg flex items-center justify-center">
                <Search className="w-4 h-4 text-green-600" />
              </div>
              <h3 className="text-base sm:text-lg font-medium text-gray-900">Search Requests</h3>
            </div>

            <div className="pl-0 sm:pl-9">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="text"
                  className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200"
                  placeholder="Search by manager or target name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            {/* Requests Section */}
            <div className="border-t pt-6">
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
                <div className="flex items-center justify-between w-full">
                  <h3 className="text-base sm:text-lg font-medium text-gray-900">Pending Requests</h3>
                  <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                    {filteredRequests.length} request{filteredRequests.length !== 1 ? "s" : ""}
                  </span>
                </div>
              </div>

              <div className="pl-0 sm:pl-9">
                {isLoading ? (
                  <div className="flex justify-center items-center h-40 bg-gray-50 rounded-lg border border-gray-200">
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
                      <p className="text-gray-600 text-sm">Loading requests...</p>
                    </div>
                  </div>
                ) : !filteredRequests.length ? (
                  <div className="flex flex-col justify-center items-center h-40 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                    <svg className="w-12 h-12 text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                      />
                    </svg>
                    <p className="text-gray-600 font-medium">No progress requests found</p>
                    <p className="text-gray-500 text-sm mt-1">
                      {searchTerm ? "Try adjusting your search terms" : "All requests have been processed"}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-96 overflow-y-auto pr-2" style={{ scrollbarWidth: "thin" }}>
                    {filteredRequests.map((request) => (
                      <div
                        key={request._id}
                        className="border border-gray-200 rounded-lg bg-white hover:bg-gray-50 transition-all duration-200 overflow-hidden shadow-sm hover:shadow-md"
                      >
                        <div className="p-4 sm:p-5">
                          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                            <div className="flex-grow">
                              <div className="flex items-center mb-4">
                                <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center mr-3">
                                  <User className="w-5 h-5 text-green-600" />
                                </div>
                                <div>
                                  <h4 className="font-semibold text-gray-800 text-base">
                                    {request.name || "Unknown User"}
                                  </h4>
                                  <p className="text-xs text-gray-500">Request Manager</p>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="flex items-start gap-3">
                                  <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                                    <Target className="w-4 h-4 text-blue-600" />
                                  </div>
                                  <div>
                                    <p className="text-xs text-gray-500 uppercase font-medium mb-1">Target Name</p>
                                    <p className="font-medium text-gray-800">{request.targetName}</p>
                                  </div>
                                </div>

                                <div className="flex items-start gap-3">
                                  <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center flex-shrink-0">
                                    <DollarSign className="w-4 h-4 text-green-600" />
                                  </div>
                                  <div>
                                    <p className="text-xs text-gray-500 uppercase font-medium mb-1">Value Achieved</p>
                                    <p className="font-bold text-gray-800 text-lg">{formatNumber(request.achieved)}</p>
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="flex gap-3 lg:ml-6 justify-end">
                              <button
                                onClick={() => handleApprove(request)}
                                disabled={processingId === request._id}
                                className={`flex items-center justify-center w-10 h-10 rounded-lg transition-all duration-300 shadow-sm
                                  ${
                                    processingId === request._id && processingType === "approve"
                                      ? "bg-green-500 text-white"
                                      : "bg-green-50 text-green-600 hover:bg-green-500 hover:text-white border border-green-200"
                                  }`}
                                title="Approve Request"
                              >
                                {processingId === request._id && processingType === "approve" ? (
                                  <svg
                                    className="animate-spin h-4 w-4 text-white"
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
                                  <CheckCircle className="w-5 h-5" />
                                )}
                              </button>

                              <button
                                onClick={() => handleReject(request)}
                                disabled={processingId === request._id}
                                className={`flex items-center justify-center w-10 h-10 rounded-lg transition-all duration-300 shadow-sm
                                  ${
                                    processingId === request._id && processingType === "reject"
                                      ? "bg-red-500 text-white"
                                      : "bg-red-50 text-red-600 hover:bg-red-500 hover:text-white border border-red-200"
                                  }`}
                                title="Reject Request"
                              >
                                {processingId === request._id && processingType === "reject" ? (
                                  <svg
                                    className="animate-spin h-4 w-4 text-white"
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
                                  <XCircle className="w-5 h-5" />
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}

export default ProgressRequestsModal
