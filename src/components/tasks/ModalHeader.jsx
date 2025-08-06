"use client"

import { FileText, X } from "lucide-react"

const ModalHeader = ({ title, onClose }) => {
  return (
    <div className="flex justify-between items-center p-4 sm:p-5 bg-gradient-to-r from-green-500/10 to-green-400/20 border-b sticky top-0 z-10">
      <h2 className="text-xl font-bold text-gray-900 flex items-center">
        <div className="w-9 h-9 rounded-full bg-gradient-to-r from-green-500/20 to-green-400/20 flex items-center justify-center mr-3">
          <FileText className="text-green-500 w-5 h-5" />
        </div>
        {title}
      </h2>

      <button
        type="button"
        className="text-gray-500 hover:text-gray-700 transition-colors p-2 rounded-full hover:bg-white/50"
        onClick={onClose}
        aria-label="Close modal"
      >
        <X className="w-5 h-5" />
      </button>
    </div>
  )
}

export default ModalHeader
