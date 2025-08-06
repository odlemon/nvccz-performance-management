"use client"

import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { useSelector } from "react-redux"
import { toast } from "sonner"
import { Check, X, ExternalLink, FileText, Calendar, User, Clipboard, Clock, Info, ArrowLeft } from "lucide-react"
import moment from "moment"
import {
  useApproveRequestMutation,
  useRejectRequestMutation,
  useGetRequestQuery,
} from "../redux/slices/api/RequestApiSlice"
import { usePostTaskActivityMutation } from "../redux/slices/api/taskApiSlice"
import { Button, Loading } from "../components"

const ReviewRequestModal = ({ isOpen, onClose, userData }) => {
  const [mounted, setMounted] = useState(false)
  const [selectedRequest, setSelectedRequest] = useState(null)
  const [viewingImage, setViewingImage] = useState(null)
  const { user } = useSelector((state) => state.auth)

  // Get the current user ID if not 
  const userId = user._id

  const { data, isLoading, refetch } = useGetRequestQuery(userId)

  const [approveRequest, { isLoading: isApproving }] = useApproveRequestMutation()
  const [rejectRequest, { isLoading: isRejecting }] = useRejectRequestMutation()
  const [postTaskActivity, { isLoading: isPostingActivity }] = usePostTaskActivityMutation()

  // Handle mounting for portal
  useEffect(() => {
    setMounted(true)
    return () => setMounted(false)
  }, [])

  // Log when the modal opens/closes
  useEffect(() => {
    console.log("Modal isOpen:", isOpen)
    if (isOpen && userId) {
      console.log("Modal opened with userId:", userId)
      // Manual refetch when modal opens
      refetch().catch((err) => console.error("Error refetching:", err))
    }
  }, [isOpen, userId, refetch])

  // Log data when it changes
  useEffect(() => {
    console.log("Request data received:", data)
  }, [data])

  const handleClose = () => {
    onClose()
    setSelectedRequest(null)
    setViewingImage(null)
  }

  // New function to go back to the list view
  const handleBackToList = () => {
    setSelectedRequest(null)
  }

  const handleApprove = async (id) => {
    try {

      // First, approve the request
      await approveRequest({ id, data: {} }).unwrap()

      // Get the request data
      const request = data?.data?.find((req) => req.id === id)
      console.log("Found request for approval:", request)

      if (request) {
        // Prepare data for the task activity
        const activityData = {
          type: request.type || "in progress",
          id: request.taskId,
          userId: request.userId,
          activity: request.activity,
          approverId: user._id,
          approvedDate: new Date(),
          date: request.created_at,
          ...(request.percentValueAchieved > 0 ? { percentValueAchieved: request.percentValueAchieved } : {}),
          ...(request.monetaryValueAchieved > 0 ? { monetaryValueAchieved: request.monetaryValueAchieved } : {}),
        }

        await postTaskActivity({
          data: activityData,
        }).unwrap()

        toast.success("Request approved and activity recorded successfully")
      } else {
        toast.success("Request approved successfully")
      }

      // Always refetch after approval
      refetch().catch((err) => console.error("Error refetching after approval:", err))
      setSelectedRequest(null)
    } catch (error) {
      console.error("Error in approval process:", error)
      toast.error(error?.data?.message || "Failed to complete the approval process")
    }
  }

  const handleReject = async (id) => {
    try {
      console.log("Rejecting request with id:", id)
      await rejectRequest({ id, data: {} }).unwrap()
      toast.success("Request rejected successfully")

      // Always refetch after rejection
      refetch().catch((err) => console.error("Error refetching after rejection:", err))
      setSelectedRequest(null)
    } catch (error) {
      toast.error(error?.data?.message || "Failed to reject request")
    }
  }

  const isImageUrl = (url) => {
    return /\.(jpg|jpeg|png|gif|webp)$/i.test(url)
  }

  const isPdfUrl = (url) => {
    return /\.pdf$/i.test(url)
  }

  const getFileType = (url) => {
    if (isImageUrl(url)) return "image"
    if (isPdfUrl(url)) return "pdf"
    if (/\.doc|\.docx/i.test(url)) return "word"
    if (/\.xls|\.xlsx/i.test(url)) return "excel"
    return "file"
  }

  const getFileIcon = (url) => {
    const type = getFileType(url)
    switch (type) {
      case "pdf":
        return <FileText className="text-red-500" />
      case "word":
        return <FileText className="text-blue-500" />
      case "excel":
        return <FileText className="text-green-500" />
      default:
        return <FileText className="text-gray-500" />
    }
  }

  const getFileNameFromUrl = (url) => {
    try {
      const decodedUrl = decodeURIComponent(url)
      return decodedUrl.substring(decodedUrl.lastIndexOf("/") + 1).split("?")[0]
    } catch {
      return "File"
    }
  }

  if (!isOpen) return null

  const modalContent = (
    <div className="fixed inset-0 z-[999999] overflow-y-auto bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden relative z-[1000000]">
        {/* Decorative top bar */}
        <div className="h-2 bg-gradient-to-r from-green-400 via-green-500 to-green-400"></div>

        {/* Header */}
        <div className="relative px-6 py-5 flex justify-between items-center border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center">
            <div className="w-12 h-12 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center mr-4">
              <Clipboard className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800 dark:text-white">Objective Review Requests</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Review and manage objective completion requests from your team
              </p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="p-2 rounded-full bg-gray-50 hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors duration-200"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto max-h-[calc(90vh-4rem)]">
          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <Loading />
            </div>
          ) : !data || !data.data || data.data.length === 0 ? (
            <div className="p-8">
              <div className="text-center py-12 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <FileText className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-lg font-medium text-gray-900 dark:text-gray-100">No review requests</h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  There are no pending review requests at this time.
                </p>
              </div>
            </div>
          ) : selectedRequest ? (
            <div className="p-4 sm:p-6">
              {/* Request Detail View */}
              <div className="bg-white dark:bg-gray-700 rounded-xl shadow-sm border border-gray-100 dark:border-gray-600 p-4 sm:p-6">
                {/* Back button for mobile and desktop */}
                <button
                  onClick={handleBackToList}
                  className="mb-4 flex items-center text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4 mr-1" />
                  <span className="text-sm font-medium">Back to list</span>
                </button>

                {/* Objective Name Banner */}
                <div className="bg-green-50 dark:bg-green-900/20 border-l-4 border-green-500 p-4 mb-6 rounded-r-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Info className="h-5 w-5 text-green-600 mr-2 flex-shrink-0" />
                      <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                        Objective: <span className="text-green-700 dark:text-green-400">{selectedRequest.task}</span>
                      </h3>
                    </div>

                    {/* Close button for details view */}
                    <button
                      onClick={handleBackToList}
                      className="p-1.5 rounded-full bg-green-100 hover:bg-green-200 text-green-700 transition-colors"
                      title="Close details"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <User className="w-5 h-5 text-gray-500 flex-shrink-0" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">Submitted by:</span>
                      <span className="font-medium text-gray-900 dark:text-gray-100">{selectedRequest.name}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-gray-500 flex-shrink-0" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">Submitted:</span>
                      <span className="font-medium text-gray-900 dark:text-gray-100">
                        {moment(selectedRequest.created_at).format("MMMM D, YYYY [at] h:mm A")}
                      </span>
                    </div>

                    {selectedRequest.link && (
                      <div className="flex items-center gap-2">
                        <ExternalLink className="w-5 h-5 text-gray-500 flex-shrink-0" />
                        <span className="text-sm text-gray-600 dark:text-gray-400">Reference Link:</span>
                        <a
                          href={selectedRequest.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 hover:underline font-medium truncate"
                        >
                          {selectedRequest.link.length > 30
                            ? selectedRequest.link.substring(0, 30) + "..."
                            : selectedRequest.link}
                        </a>
                      </div>
                    )}

                    {selectedRequest.monetaryValueAchieved > 0 && (
                      <div className="flex items-center gap-2">
                        <Clock className="w-5 h-5 text-gray-500 flex-shrink-0" />
                        <span className="text-sm text-gray-600 dark:text-gray-400">Metric Value Achieved:</span>
                        <span className="font-medium text-green-600">
                          {selectedRequest.monetaryValueAchieved.toFixed(2)}
                        </span>
                      </div>
                    )}

                    {selectedRequest.percentValueAchieved > 0 && (
                      <div className="flex items-center gap-2">
                        <Clock className="w-5 h-5 text-gray-500 flex-shrink-0" />
                        <span className="text-sm text-gray-600 dark:text-gray-400">Percentage Value Achieved:</span>
                        <span className="font-medium text-green-600">
                          {selectedRequest.percentValueAchieved.toFixed(2)}%
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                    <h4 className="font-medium text-gray-800 dark:text-gray-200 mb-2">Activity Details</h4>
                    <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap break-words">
                      {selectedRequest.activity}
                    </p>
                  </div>
                </div>

                {selectedRequest.assets && selectedRequest.assets.length > 0 && (
                  <div className="mt-6">
                    <h4 className="font-medium text-gray-800 dark:text-gray-200 mb-3">
                      Attachments ({selectedRequest.assets.length})
                    </h4>
                    <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {selectedRequest.assets.map((asset, index) => (
                        <div key={index} className="group relative">
                          {isImageUrl(asset) ? (
                            <div
                              className="h-24 w-full rounded border border-gray-200 overflow-hidden cursor-pointer hover:opacity-90 transition-opacity"
                              onClick={() => setViewingImage(asset)}
                            >
                              <img
                                src={asset || "/placeholder.svg"}
                                alt="Attachment"
                                className="h-full w-full object-cover"
                              />
                            </div>
                          ) : (
                            <a
                              href={asset}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="h-24 w-full rounded border border-gray-200 bg-gray-50 flex flex-col items-center justify-center hover:bg-gray-100 transition-colors"
                            >
                              {getFileIcon(asset)}
                              <span className="text-xs text-gray-600 mt-2 px-2 truncate w-full text-center">
                                {getFileNameFromUrl(asset)}
                              </span>
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-8 flex flex-col sm:flex-row justify-between sm:justify-end gap-3">
                  <Button
                    type="button"
                    label="Back to List"
                    onClick={handleBackToList}
                    className="sm:hidden bg-gray-100 text-gray-700 hover:bg-gray-200 flex items-center justify-center gap-2"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back to List
                  </Button>

                  <div className="flex gap-3">
                    <Button
                      type="button"
                      label="Reject"
                      onClick={() => handleReject(selectedRequest.id)}
                      className="flex-1 sm:flex-none bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 flex items-center justify-center gap-2"
                      disabled={isRejecting || isApproving}
                    >
                      <X className="w-4 h-4" />
                      Reject
                    </Button>
                    <Button
                      type="button"
                      label="Approve"
                      onClick={() => handleApprove(selectedRequest.id)}
                      className="flex-1 sm:flex-none bg-green-600 text-white hover:bg-green-700 flex items-center justify-center gap-2"
                      disabled={isRejecting || isApproving}
                    >
                      <Check className="w-4 h-4" />
                      Approve
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-4 sm:p-6">
              <div className="space-y-4 sm:space-y-6">
                {data.data.map((request) => (
                  <div
                    key={request.id}
                    className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 sm:p-5 hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => setSelectedRequest(request)}
                  >
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3 sm:gap-0">
                      <div>
                        {/* Highlight the objective name */}
                        <h3 className="font-medium text-lg text-gray-800 dark:text-gray-200 break-words">
                          <span className="text-green-700 dark:text-green-500">Objective:</span> {request.task}
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Submitted by {request.name} • {moment(request.created_at).fromNow()}
                        </p>
                      </div>

                      <div className="flex space-x-2 self-end sm:self-auto">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleReject(request.id)
                          }}
                          disabled={isRejecting || isApproving}
                          className="p-2 bg-red-100 text-red-700 rounded-full hover:bg-red-200 transition-colors"
                          title="Reject"
                        >
                          <X size={18} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleApprove(request.id)
                          }}
                          disabled={isRejecting || isApproving}
                          className="p-2 bg-green-100 text-green-700 rounded-full hover:bg-green-200 transition-colors"
                          title="Approve"
                        >
                          <Check size={18} />
                        </button>
                      </div>
                    </div>

                    <div className="mt-3">
                      <p className="text-gray-700 dark:text-gray-300 line-clamp-2 break-words">{request.activity}</p>

                      <div className="mt-3 flex flex-wrap gap-2 sm:gap-3">
                        {request.monetaryValueAchieved > 0 && (
                          <span className="inline-flex items-center px-2 sm:px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            Metric: {request.monetaryValueAchieved.toFixed(2)}
                          </span>
                        )}

                        {request.percentValueAchieved > 0 && (
                          <span className="inline-flex items-center px-2 sm:px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            Percentage: {request.percentValueAchieved.toFixed(2)}%
                          </span>
                        )}

                        {request.assets && request.assets.length > 0 && (
                          <span className="inline-flex items-center px-2 sm:px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                            <FileText className="w-3 h-3 mr-1" />
                            {request.assets.length} attachment{request.assets.length !== 1 ? "s" : ""}
                          </span>
                        )}

                        {request.link && (
                          <span className="inline-flex items-center px-2 sm:px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                            <ExternalLink className="w-3 h-3 mr-1" />
                            Link
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Image Viewer */}
        {viewingImage && (
          <div className="fixed inset-0 z-[1000001] bg-black bg-opacity-90 flex items-center justify-center p-4">
            <button
              onClick={() => setViewingImage(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={viewingImage || "/placeholder.svg"}
              alt="Full size preview"
              className="max-w-full max-h-[90vh] object-contain"
            />
          </div>
        )}
      </div>
    </div>
  )

  return mounted ? createPortal(modalContent, document.body) : null
}

export default ReviewRequestModal
