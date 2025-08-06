"use client"

import { useState, useEffect, useRef } from "react"
import { FaChevronDown, FaChevronUp, FaTrashAlt, FaCheck } from "react-icons/fa"
import ConfirmationModal from "./confirmation-modal"

const TargetSelector = ({ targets = [], selectedTarget, setSelectedTarget, onDeleteTarget, className = "" }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [targetToDelete, setTargetToDelete] = useState(null)
  const dropdownRef = useRef(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  // Handle target selection
  const handleSelectTarget = (targetId) => {
    setSelectedTarget(targetId)
    setIsOpen(false)
  }

  // Handle delete button click
  const handleDeleteClick = (e, targetId) => {
    e.stopPropagation()
    setTargetToDelete(targetId)
    setConfirmDelete(true)
  }

  // Confirm deletion
  const confirmDeleteTarget = () => {
    if (targetToDelete) {
      onDeleteTarget(targetToDelete)
    }
  }

  // Get selected target name
  const selectedTargetName = targets.find((target) => target._id === selectedTarget)?.revenueName || "Choose Target"

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {/* Selected target button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`
          flex items-center justify-between w-full py-2.5 px-4 
          bg-white border border-gray-200 rounded-lg shadow-sm 
          hover:border-green-300 transition-all duration-200
          focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent
          ${isOpen ? "ring-2 ring-green-200" : ""}
        `}
      >
        <span className="font-medium text-gray-700 truncate">{selectedTargetName}</span>
        <span className="ml-2 text-gray-500">{isOpen ? <FaChevronUp size={14} /> : <FaChevronDown size={14} />}</span>
      </button>

      {/* Dropdown menu */}
      {isOpen && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto animate-fadeIn">
          {targets.length > 0 ? (
            targets.map((target) => (
              <div key={target._id} className="border-b border-gray-100 last:border-b-0">
                <div className="flex justify-between items-center hover:bg-gray-50 transition-colors duration-150">
                  <button
                    onClick={() => handleSelectTarget(target._id)}
                    className="flex items-center flex-1 p-3 text-left"
                  >
                    <span
                      className={`w-5 mr-2 ${selectedTarget === target._id ? "text-green-500" : "text-transparent"}`}
                    >
                      {selectedTarget === target._id && <FaCheck size={14} />}
                    </span>
                    <span
                      className={`font-medium ${selectedTarget === target._id ? "text-green-600" : "text-gray-700"}`}
                    >
                      {target.revenueName}
                    </span>
                  </button>
                  <button
                    onClick={(e) => handleDeleteClick(e, target._id)}
                    className="p-3 text-gray-400 hover:text-red-500 transition-colors duration-150"
                    title="Delete target"
                  >
                    <FaTrashAlt size={14} />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="p-3 text-gray-500 text-center">No targets available</div>
          )}
        </div>
      )}

      {/* Confirmation Modal */}
      <ConfirmationModal
        open={confirmDelete}
        setOpen={setConfirmDelete}
        title="Delete Target"
        message="Are you sure you want to delete this target? This action cannot be undone and all associated data will be permanently removed."
        onConfirm={confirmDeleteTarget}
        confirmText="Delete"
        cancelText="Cancel"
      />
    </div>
  )
}

export default TargetSelector
