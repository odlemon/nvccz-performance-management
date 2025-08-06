import { CheckCircle, Clock, XCircle } from "lucide-react"
import moment from "moment"

const ReviewRequestStatus = ({ reviewRequest }) => {
  if (!reviewRequest) return null

  const getStatusDetails = (status) => {
    switch (status) {
      case "pending":
        return {
          icon: <Clock className="w-5 h-5 text-amber-500" />,
          label: "Pending Review",
          bgColor: "bg-amber-50",
          borderColor: "border-amber-200",
          textColor: "text-amber-700",
        }
      case "accepted":
        return {
          icon: <CheckCircle className="w-5 h-5 text-green-500" />,
          label: "Approved",
          bgColor: "bg-green-50",
          borderColor: "border-green-200",
          textColor: "text-green-700",
        }
      case "rejected":
        return {
          icon: <XCircle className="w-5 h-5 text-red-500" />,
          label: "Rejected",
          bgColor: "bg-red-50",
          borderColor: "border-red-200",
          textColor: "text-red-700",
        }
      default:
        return {
          icon: <Clock className="w-5 h-5 text-gray-500" />,
          label: "Unknown Status",
          bgColor: "bg-gray-50",
          borderColor: "border-gray-200",
          textColor: "text-gray-700",
        }
    }
  }

  const { icon, label, bgColor, borderColor, textColor } = getStatusDetails(reviewRequest.status)

  return (
    <div className={`mt-4 mb-6 p-4 rounded-lg border ${borderColor} ${bgColor}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {icon}
          <span className={`font-medium ${textColor}`}>Review Request: {label}</span>
        </div>
        <span className="text-xs text-gray-500">
          {reviewRequest.updated_at
            ? `Last updated ${moment(reviewRequest.updated_at).fromNow()}`
            : `Submitted ${moment(reviewRequest.created_at).fromNow()}`}
        </span>
      </div>

      {reviewRequest.status === "rejected" && reviewRequest.rejectionReason && (
        <div className="mt-2 text-sm text-red-600 bg-red-50 p-2 rounded border border-red-100">
          <span className="font-medium">Reason:</span> {reviewRequest.rejectionReason}
        </div>
      )}
    </div>
  )
}

export default ReviewRequestStatus
