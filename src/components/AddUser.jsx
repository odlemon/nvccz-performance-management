"use client"

import { useState, useEffect, useRef } from "react"
import { useForm } from "react-hook-form"
import { useDispatch, useSelector } from "react-redux"
import { toast } from "sonner"
import { useRegisterMutation } from "../redux/slices/api/authApiSlice"
import { useUpdateUserMutation } from "../redux/slices/api/userApiSlice"
import { useGetAllDepartmentsQuery } from "../redux/slices/api/departmentApiSlice"
import { setCredentials } from "../redux/slices/authSlice"
import { useGetBranchesQuery } from "../redux/slices/api/branchApiSlice"
import emailjs from "@emailjs/browser"
import { getDownloadURL, getStorage, ref, uploadBytesResumable } from "firebase/storage"
import { usePermissions } from "../utils/PermissionsContext"
import { createPortal } from "react-dom"

const AddUser = ({ open, setOpen, userData, roles, isLoadingRoles, branch }) => {
  const defaultValues = userData ?? {}
  const { user } = useSelector((state) => state.auth)
  const { data: departments, isLoading: isLoadingDepartments } = useGetAllDepartmentsQuery()
  const { permissions } = usePermissions()
  const [profilePicture, setProfilePicture] = useState(null)
  const [selectedRole, setSelectedRole] = useState(null)
  const [selectedBranch, setSelectedBranch] = useState(userData?.branch || null)
  const { data: branches } = useGetBranchesQuery()
  const modalBodyRef = useRef(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm({
    defaultValues: {
      ...defaultValues, // include all other fields
      department: userData?.department || "", // set the default value for department
    },
  })

  const dispatch = useDispatch()

  const [addNewUser, { isLoading }] = useRegisterMutation()
  const [updateUser, { isLoading: isUpdating }] = useUpdateUserMutation()

  const sendLoginEmail = async (emailAddress, password) => {
    const templateParams = {
      to_email: emailAddress,
      user_email: emailAddress,
      message: `Email: ${emailAddress}\nPassword: ${password}`,
    }

    try {
      await emailjs.send("service_5e7jgxs", "template_ln8tt7p", templateParams, "lqj3GFBaYHFg6PrWj")
      console.log("Email sent successfully")
    } catch (error) {
      console.error("Error sending email:", error)
    }
  }

  const uploadFile = async (file) => {
    const storage = getStorage()
    const name = new Date().getTime() + "_" + file.name
    const storageRef = ref(storage, name)
    const uploadTask = uploadBytesResumable(storageRef, file)

    return new Promise((resolve, reject) => {
      uploadTask.on(
        "state_changed",
        (snapshot) => {
          console.log("Uploading...")
        },
        (error) => {
          console.error("Upload failed:", error)
          reject(error)
        },
        () => {
          getDownloadURL(uploadTask.snapshot.ref)
            .then((downloadURL) => {
              console.log("Profile picture uploaded, URL:", downloadURL)
              resolve(downloadURL)
            })
            .catch((error) => {
              console.error("Failed to get download URL:", error)
              reject(error)
            })
        },
      )
    })
  }

  const watchedRole = watch("role")

  useEffect(() => {
    if (watchedRole && roles && roles.length > 0) {
      const role = roles.find((r) => r._id === watchedRole)
      setSelectedRole(role || null)
    }
  }, [watchedRole, roles])

  const handleOnSubmit = async (data) => {
    try {
      let profilePictureURL = null

      if (profilePicture) {
        profilePictureURL = await uploadFile(profilePicture)
      }

      const updatedData = {
        ...data,
        profilePictureURL: profilePictureURL || data.profilePictureURL,
        branchId: selectedBranch || selectedRole?.branch,
        _id: userData?._id,
      }

      let res
      if (userData) {
        res = await updateUser(updatedData).unwrap()
        toast.success(res?.message || "Profile updated successfully")

        if (userData?._id === user?._id) {
          dispatch(setCredentials({ ...res?.user }))
        }
      } else {
        res = await addNewUser({
          ...updatedData,
          password: data?.email,
        }).unwrap()

        // Send email after successful user creation
        try {
          await sendLoginEmail(res.email, res.password)
          toast.success("New User added successfully and login credentials sent via email")
        } catch (emailError) {
          console.error("Email sending failed:", emailError)
          toast.success("New User added successfully (email sending failed)")
        }
      }

      // Close modal after a brief delay to show the success message
      setTimeout(() => {
        setOpen(false)
      }, 2000) // Increased to 2 seconds to ensure success message is visible
    } catch (err) {
      console.log(err)
      toast.error(err?.data?.message || err.error || "An error occurred")
    }
  }

  const handleClose = () => {
    setOpen(false)
  }

  const filteredRoles = roles?.filter((role) => {
    if (role.branch) {
      //console.log("Checking role:", role); // Log the role being checked
      return role.branch._id === branch // Compare with branch
    }
    return false
  })

  // Filter departments
  const filteredDepartments = departments?.filter((department) => {
    if (department.branch) {
      return department.branch._id === branch // Compare with branch
    }
    return false // Exclude if branch is null
  })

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

  console.log("user data", userData)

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
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d={
                    userData
                      ? "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                      : "M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
                  }
                />
              </svg>
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900">
                {userData ? "Update Profile" : "Add New User"}
              </h2>
              <p className="text-xs sm:text-sm text-gray-600 hidden sm:block">
                {userData ? "Update user information and settings" : "Create a new user account"}
              </p>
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
        <form onSubmit={handleSubmit(handleOnSubmit)} className="flex flex-col flex-1 overflow-hidden">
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
                {userData
                  ? "Update user information. Changes will be reflected across the system and may affect access permissions."
                  : "Create a new user account. Login credentials will be automatically generated and sent via email."}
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
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                </div>
                <h3 className="text-base sm:text-lg font-medium text-gray-900">Basic Information</h3>
              </div>

              <div className="space-y-4 pl-0 sm:pl-9">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      placeholder="Enter full name"
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200"
                      {...register("name", {
                        required: "Full name is required!",
                      })}
                    />
                    {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>}
                  </div>

                  <div>
                    <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                      Title
                    </label>
                    <input
                      type="text"
                      id="title"
                      placeholder="Enter title"
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200"
                      {...register("title", {
                        required: "Title is required!",
                      })}
                    />
                    {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>}
                  </div>
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    placeholder="Enter email address"
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200"
                    {...register("email", {
                      required: "Email Address is required!",
                    })}
                  />
                  {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
                </div>
              </div>

              {/* Role and Department Section - Only for new users */}
              {!userData && (
                <div className="border-t pt-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-6 h-6 bg-green-100 rounded-lg flex items-center justify-center">
                      <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                        />
                      </svg>
                    </div>
                    <h3 className="text-base sm:text-lg font-medium text-gray-900">Role & Department</h3>
                  </div>

                  <div className="space-y-4 pl-0 sm:pl-9">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {permissions.includes("can view roles") && (
                        <div>
                          <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-2">
                            Role
                          </label>
                          {isLoadingRoles ? (
                            <div className="flex items-center justify-center py-8">
                              <svg
                                className="animate-spin h-6 w-6 text-green-600"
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
                            </div>
                          ) : (
                            <div className="relative">
                              <select
                                id="role"
                                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 appearance-none bg-white"
                                {...register("role", { required: "User role is required!" })}
                              >
                                <option value="">Select Role</option>
                                {filteredRoles?.map((role) => (
                                  <option key={role._id} value={role._id}>
                                    {role.name}
                                  </option>
                                ))}
                              </select>
                              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                                <svg
                                  className="w-4 h-4 text-gray-400"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M19 9l-7 7-7-7"
                                  />
                                </svg>
                              </div>
                            </div>
                          )}
                          {errors.role && <p className="mt-1 text-sm text-red-600">{errors.role.message}</p>}
                        </div>
                      )}

                      {permissions.includes("can view departments") && (
                        <div>
                          <label htmlFor="department" className="block text-sm font-medium text-gray-700 mb-2">
                            Department
                          </label>
                          {isLoadingDepartments ? (
                            <div className="flex items-center justify-center py-8">
                              <svg
                                className="animate-spin h-6 w-6 text-green-600"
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
                            </div>
                          ) : (
                            <div className="relative">
                              <select
                                id="department"
                                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 appearance-none bg-white"
                                {...register("department", { required: "Department is required!" })}
                              >
                                <option value="">Select Department</option>
                                {filteredDepartments?.map((department) => (
                                  <option key={department._id} value={department.name}>
                                    {department.name}
                                  </option>
                                ))}
                              </select>
                              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                                <svg
                                  className="w-4 h-4 text-gray-400"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M19 9l-7 7-7-7"
                                  />
                                </svg>
                              </div>
                            </div>
                          )}
                          {errors.department && (
                            <p className="mt-1 text-sm text-red-600">{errors.department.message}</p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Additional Settings Section - Only for existing users */}
              {userData && (
                <div className="border-t pt-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-6 h-6 bg-green-100 rounded-lg flex items-center justify-center">
                      <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                    </div>
                    <h3 className="text-base sm:text-lg font-medium text-gray-900">Additional Settings</h3>
                  </div>

                  <div className="space-y-4 pl-0 sm:pl-9">
                    <div>
                      <label htmlFor="branch" className="block text-sm font-medium text-gray-700 mb-2">
                        Branch
                      </label>
                      <div className="relative">
                        <select
                          id="branch"
                          className="w-full px-3 py-2.5 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 appearance-none bg-white"
                          {...register("branch", { required: "Branch is required!" })}
                        >
                          <option value="">Select Branch</option>
                          {branches?.map((branch) => (
                            <option key={branch._id} value={branch._id}>
                              {branch.name}
                            </option>
                          ))}
                        </select>
                        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                          </svg>
                        </div>
                      </div>
                      {errors.branch && <p className="mt-1 text-sm text-red-600">{errors.branch.message}</p>}
                    </div>

                    <div>
                      <label htmlFor="profilePicture" className="block text-sm font-medium text-gray-700 mb-2">
                        Profile Picture
                      </label>
                      <div className="relative">
                        <input
                          type="file"
                          id="profilePicture"
                          accept="image/*"
                          className="w-full px-3 py-2.5 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 file:mr-4 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
                          onChange={(e) => setProfilePicture(e.target.files[0])}
                        />
                      </div>
                      <p className="mt-1 text-xs text-gray-500">Upload a new profile picture (optional)</p>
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
              onClick={() => setOpen(false)}
              disabled={isLoading || isUpdating}
              className="w-full sm:w-auto px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || isUpdating}
              className="w-full sm:w-auto px-4 py-2.5 text-sm font-medium text-white bg-green-600 border border-transparent rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2"
            >
              {(isLoading || isUpdating) && (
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
              {isLoading || isUpdating
                ? userData
                  ? "Updating..."
                  : "Creating..."
                : userData
                  ? "Update Profile"
                  : "Create User"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  )
}

export default AddUser
