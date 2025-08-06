"use client"

import { Loader2 } from "lucide-react"

const ModalFooter = ({ onClose, isLoading, isEditMode, uploading }) => {
  return (
    <div className="border-t border-gray-200 p-4 sm:p-5 bg-gray-50 sticky bottom-0">
      <div className="flex justify-end space-x-3">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-sm sm:text-base border border-gray-300 rounded-lg text-gray-700 bg-white hover:bg-gray-50 transition-all duration-200 font-medium"
          disabled={isLoading}
        >
          Cancel
        </button>

        <button
          type="submit"
          form="objective-form"
          className="px-4 py-2 text-sm sm:text-base bg-gradient-to-r from-green-500 to-green-400 hover:from-green-600 hover:to-green-500 focus:ring-green-500/50 focus:outline-none focus:ring-2 focus:ring-offset-2 text-white font-medium rounded-lg transition-all duration-200 flex items-center justify-center shadow-sm hover:shadow min-w-[120px] sm:min-w-[140px]"
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <Loader2 className="animate-spin h-4 w-4 mr-2" />
              {uploading ? "Uploading..." : isEditMode ? "Updating..." : "Creating..."}
            </>
          ) : (
            <>{isEditMode ? "Update Objective" : "Create Objective"}</>
          )}
        </button>
      </div>
    </div>
  )
}

export default ModalFooter
