"use client"

import { useState, useEffect, useRef } from "react"
import { toast } from "sonner"
import { useUpdateRoleMutation } from "../redux/slices/api/roleApiSlice"

const EditRoleModal = ({ open, setOpen, branchId, refetch, role }) => {
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [permissions, setPermissions] = useState([
    // Organisation Permissions
    { name: "can view personal dashboard", value: false },
    { name: "can approve or reject branch progress", value: false },
    { name: "can approve or reject objective activity requests", value: false },
    { name: "can access organisation dashboard", value: false },
    { name: "can set organisation objective", value: false },
    { name: "can update branch progress", value: false },

    // Tasks Permissions
    { name: "can create tasks", value: false },
    { name: "can duplicate task", value: false },
    { name: "can add task activity", value: false },
    { name: "can view all tasks", value: false },
    { name: "can view tasks", value: false },
    { name: "can view task details", value: false },
    { name: "can evaluate performance", value: false },
    { name: "can create subtask", value: false },
    { name: "can update task", value: false },
    { name: "can change task stage", value: false },
    { name: "can trash task", value: false },
    { name: "can delete task", value: false },

    // Branches Permissions
    { name: "can create branches", value: false },
    { name: "can view branches", value: false },
    { name: "can view all branches", value: false },
    { name: "can view branch details", value: false },
    { name: "can update branches", value: false },
    { name: "can delete branches", value: false },

    // Departments Permissions
    { name: "can create departments", value: false },
    { name: "can view departments", value: false },
    { name: "can view all departments", value: false },
    { name: "can view department details", value: false },
    { name: "can update departments", value: false },
    { name: "can delete departments", value: false },

    // KPIs Permissions
    { name: "can create KPIs", value: false },
    { name: "can view KPIs", value: false },
    { name: "can view all KPIs", value: false },
    { name: "can view KPI details", value: false },
    { name: "can update KPIs", value: false },
    { name: "can delete KPIs", value: false },

    // Roles Permissions
    { name: "can create roles", value: false },
    { name: "can view roles", value: false },
    { name: "can view all roles", value: false },
    { name: "can view role details", value: false },
    { name: "can update roles", value: false },
    { name: "can delete roles", value: false },

    // Team List Permissions
    { name: "can view team list", value: false },

    // Additional Permissions
    { name: "can view dashboard", value: false },
    { name: "assess individual performance", value: false },
    { name: "delete objectives", value: false },
    { name: "modify objectives", value: false },
    { name: "view overall performance", value: false },
    { name: "change objective status", value: false },
  ])
  const [selectAll, setSelectAll] = useState(false) // State for "Select All" checkbox

  const [updateRole, { isLoading }] = useUpdateRoleMutation()
  const modalBodyRef = useRef(null)

  // Helper function to format permission display text
  const formatPermissionDisplay = (permissionName) => {
    if (permissionName.startsWith("can ")) {
      // Remove 'can ' prefix for permissions that start with it
      return permissionName
        .replace("can ", "")
        .split(" ")
        .map((word) => word.charAt(0) + word.slice(1))
        .join(" ")
    }
    // For permissions without 'can ', just capitalize each word
    return permissionName
      .split(" ")
      .map((word) => word.charAt(0) + word.slice(1))
      .join(" ")
  }

  const handlePermissionChange = (index) => {
    const updatedPermissions = [...permissions]
    updatedPermissions[index].value = !updatedPermissions[index].value
    setPermissions(updatedPermissions)
    // Check if all permissions are selected
    setSelectAll(updatedPermissions.every((perm) => perm.value))
  }

  const handleSelectAllChange = () => {
    const updatedPermissions = permissions.map((perm) => ({
      ...perm,
      value: !selectAll,
    }))
    setPermissions(updatedPermissions)
    setSelectAll(!selectAll)
  }

  const roleId = role?.id

  const handleSubmit = async () => {
    if (!name.trim()) {
      toast.error("Role name is required")
      return
    }

    const selectedPermissions = permissions
      .filter((perm) => perm.value)
      .map((perm) => ({ name: perm.name, value: perm.value }))

    try {
      await updateRole({
        id: roleId,
        data: {
          name,
          permissions: selectedPermissions,
          description,
          branchId,
        },
      }).unwrap()

      toast.success("Role updated successfully")
      setOpen(false)
      resetForm()
      refetch()
    } catch (err) {
      toast.error(err?.data?.message || err.error)
    }
  }

  const resetForm = () => {
    setName("")
    setDescription("")
    setPermissions(permissions.map((perm) => ({ ...perm, value: false })))
    setSelectAll(false) // Reset "Select All" state
  }

  const handleClose = () => {
    setOpen(false)
  }

  useEffect(() => {
    if (open) {
      if (role) {
        setName(role.name)
        setDescription(role.description)
        const updatedPermissions = permissions.map((perm) => ({
          ...perm,
          value: role.permissions?.some((rPerm) => rPerm.name === perm.name) || false,
        }))
        setPermissions(updatedPermissions)
        setSelectAll(updatedPermissions.every((perm) => perm.value)) // Update "Select All" state
      } else {
        resetForm()
      }
    }
  }, [open, role])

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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/50">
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
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Edit Role</h2>
              <p className="text-xs sm:text-sm text-gray-600 hidden sm:block">Update role details and permissions</p>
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
              Update the role by modifying its name, description, and permissions. Changes will affect all users
              assigned to this role.
            </p>
          </div>

          <div className="space-y-6">
            {/* Basic Information Section */}
            <div className="flex items-center gap-3 mb-4">
              <div className="w-6 h-6 bg-green-100 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              </div>
              <h3 className="text-base sm:text-lg font-medium text-gray-900">Basic Information</h3>
            </div>

            <div className="space-y-4 pl-0 sm:pl-9">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                    Role Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200"
                    required
                    placeholder="Enter role name"
                  />
                </div>

                <div>
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 resize-none"
                    rows="3"
                    placeholder="Enter role description"
                  />
                </div>
              </div>
            </div>

            {/* Permissions Section */}
            <div className="border-t pt-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-6 h-6 bg-green-100 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                    />
                  </svg>
                </div>
                <h3 className="text-base sm:text-lg font-medium text-gray-900">Permissions</h3>
              </div>

              <div className="space-y-4 pl-0 sm:pl-9">
                {/* Select All Checkbox */}
                <div className="flex items-center p-3 bg-gray-50 border border-gray-200 rounded-lg">
                  <input
                    id="selectAll"
                    type="checkbox"
                    checked={selectAll}
                    onChange={handleSelectAllChange}
                    className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                  />
                  <label htmlFor="selectAll" className="ml-2 text-sm font-medium text-gray-700">
                    Select All Permissions
                  </label>
                </div>

                {/* Permissions Grid */}
                <div className="border border-gray-200 rounded-lg p-4 bg-white">
                  <div
                    className="grid grid-cols-1 lg:grid-cols-2 gap-4 max-h-80 overflow-y-auto"
                    style={{ scrollbarWidth: "thin" }}
                  >
                    <div className="space-y-3">
                      {permissions.slice(0, Math.ceil(permissions.length / 2)).map((permission, index) => (
                        <div
                          key={permission.name}
                          className="flex items-center p-2 hover:bg-gray-50 rounded-lg transition-colors duration-200"
                        >
                          <input
                            id={permission.name}
                            name={permission.name}
                            type="checkbox"
                            checked={permission.value}
                            onChange={() => handlePermissionChange(index)}
                            className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                          />
                          <label htmlFor={permission.name} className="ml-2 text-sm text-gray-700 cursor-pointer">
                            {formatPermissionDisplay(permission.name)}
                          </label>
                        </div>
                      ))}
                    </div>
                    <div className="space-y-3">
                      {permissions.slice(Math.ceil(permissions.length / 2)).map((permission, index) => (
                        <div
                          key={permission.name}
                          className="flex items-center p-2 hover:bg-gray-50 rounded-lg transition-colors duration-200"
                        >
                          <input
                            id={permission.name}
                            name={permission.name}
                            type="checkbox"
                            checked={permission.value}
                            onChange={() => handlePermissionChange(index + Math.ceil(permissions.length / 2))}
                            className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                          />
                          <label htmlFor={permission.name} className="ml-2 text-sm text-gray-700 cursor-pointer">
                            {formatPermissionDisplay(permission.name)}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Selected Permissions Count */}
                <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                  <span className="font-medium">
                    {permissions.filter((perm) => perm.value).length} of {permissions.length} permissions selected
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 p-4 sm:p-6 border-t bg-gray-50">
          <button
            type="button"
            onClick={handleClose}
            disabled={isLoading}
            className="w-full sm:w-auto px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isLoading}
            className="w-full sm:w-auto px-4 py-2.5 text-sm font-medium text-white bg-green-600 border border-transparent rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2"
          >
            {isLoading && (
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
            {isLoading ? "Updating..." : "Update Role"}
          </button>
        </div>
      </div>
    </div>
  )
}

export default EditRoleModal
