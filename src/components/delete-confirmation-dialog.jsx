"use client"

import { Trash2 } from "lucide-react"

const DeleteConfirmationDialog = ({ deleteDialogOpen, setDeleteDialogOpen, deleteType, confirmDelete, modalRef }) => {
  if (!deleteDialogOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <div
        ref={modalRef}
        className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-md w-full p-6 mx-auto border border-gray-200 dark:border-gray-700 animate-in zoom-in-95 duration-200"
      >
        <div className="flex items-center gap-4 mb-4">
          <div className="h-10 w-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center flex-shrink-0">
            <Trash2 className="h-5 w-5 text-red-600 dark:text-red-400" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Confirm Deletion</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Are you sure you want to delete this {deleteType}?
            </p>
          </div>
        </div>
        <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm">
          This action cannot be undone. This will permanently delete the {deleteType} and all associated data.
        </p>
        <div className="flex justify-end gap-3">
          <button
            onClick={() => setDeleteDialogOpen(false)}
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-lg transition-colors text-sm font-medium"
          >
            Cancel
          </button>
          <button
            onClick={confirmDelete}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors text-sm font-medium flex items-center gap-2"
          >
            <Trash2 className="h-4 w-4" />
            Delete {deleteType.charAt(0).toUpperCase() + deleteType.slice(1)}
          </button>
        </div>
      </div>
    </div>
  )
}

export default DeleteConfirmationDialog
