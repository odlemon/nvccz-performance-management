"use client"

import { Menu, Transition } from "@headlessui/react"
import { Fragment, useState, useEffect } from "react"
import { FaUser, FaUserLock, FaMoneyBill, FaPlayCircle, FaCog, FaClipboardList } from "react-icons/fa"
import { IoLogOutOutline } from "react-icons/io5"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { useLogoutMutation } from "../redux/slices/api/authApiSlice"
import { logout } from "../redux/slices/authSlice"
import { getInitials } from "../utils"
import AddUser from "./AddUser"
import EmployeeModal from "./EmployeeModal"
import TutorialModal from "./TutorialModal"
import ApproveProgressModal from "./ApproveProgressModal"
import ChangePassword from "./ChangePassword"
import { usePermissions } from "../utils/PermissionsContext"
import ReviewRequestModal from "./ReviewRequestModal"

const UserAvatar = () => {
  const [open, setOpen] = useState(false)
  const [openPassword, setOpenPassword] = useState(false)
  const [openEmployeeModal, setOpenEmployeeModal] = useState(false)
  const [openTutorialModal, setOpenTutorialModal] = useState(false)
  const [openApproveRequestModal, setOpenApproveRequestModal] = useState(false)
  const [openReviewRequestModal, setOpenReviewRequestModal] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [animateRing, setAnimateRing] = useState(false)
  const { user } = useSelector((state) => state.auth)
  const [logoutUser] = useLogoutMutation()
  const { permissions } = usePermissions()
  const dispatch = useDispatch()
  const navigate = useNavigate()

  // Animate ring effect periodically
  useEffect(() => {
    const interval = setInterval(() => {
      if (!isHovered && !isMenuOpen) {
        setAnimateRing(true)
        setTimeout(() => setAnimateRing(false), 2000)
      }
    }, 10000)

    return () => clearInterval(interval)
  }, [isHovered, isMenuOpen])

  const logoutHandler = async () => {
    try {
      await logoutUser().unwrap()
      dispatch(logout())
      navigate("/log-in")
    } catch (error) {
      toast.error("Something went wrong. Please try again.")
    }
  }

  // Generate gradient colors based on user name
  const generateGradient = (name) => {
    if (!name) return "from-green-400 to-green-600"

    const charCode = name.charCodeAt(0)
    const gradients = [
      "from-green-400 to-emerald-600",
      "from-blue-400 to-indigo-600",
      "from-purple-400 to-violet-600",
      "from-amber-400 to-orange-600",
      "from-rose-400 to-pink-600",
      "from-cyan-400 to-sky-600",
      "from-fuchsia-400 to-purple-600",
      "from-teal-400 to-emerald-600",
    ]

    return gradients[charCode % gradients.length]
  }

  const gradientClass = generateGradient(user?.name)

  // Menu items with icons and labels
  const menuItems = [
    {
      id: "profile",
      label: "Profile",
      icon: <FaUser className="text-green-600 dark:text-green-400" />,
      onClick: () => setOpen(true),
    },
    {
      id: "password",
      label: "Change Password",
      icon: <FaUserLock className="text-blue-600 dark:text-blue-400" />,
      onClick: () => setOpenPassword(true),
    },
    {
      id: "performance",
      label: "My Performance",
      icon: <FaCog className="text-purple-600 dark:text-purple-400" />,
      onClick: () => setOpenEmployeeModal(true),
    },
    {
      id: "tutorials",
      label: "Tutorials",
      icon: <FaPlayCircle className="text-amber-600 dark:text-amber-400" />,
      onClick: () => setOpenTutorialModal(true),
    },
  ]

  // Conditional menu items
  if (permissions.includes("can approve or reject branch progress")) {
    menuItems.push({
      id: "progress",
      label: "Progress Requests",
      icon: <FaMoneyBill className="text-cyan-600 dark:text-cyan-400" />,
      onClick: () => setOpenApproveRequestModal(true),
    })
  }

  // Conditional menu item for objective requests
  if (permissions.includes("can approve or reject objective activity requests")) {
    menuItems.push({
      id: "objective-requests",
      label: "Objective Requests",
      icon: <FaClipboardList className="text-teal-600 dark:text-teal-400" />,
      onClick: () => setOpenReviewRequestModal(true),
    })
  }

  return (
    <>
      <div className="relative">
        <Menu as="div" className="relative inline-block text-left">
          {({ open }) => {
            return (
              <>
                <div>
                  <Menu.Button
                    className={`relative group outline-none focus:outline-none`}
                    onMouseEnter={() => setIsHovered(true)}
                    onMouseLeave={() => setIsHovered(false)}
                  >
                    <div
                      className={`
                      relative w-10 h-10 2xl:w-12 2xl:h-12 rounded-full 
                      flex items-center justify-center 
                      transition-all duration-300 transform
                      ${isHovered || open ? "scale-110" : "scale-100"}
                      overflow-hidden
                      ${animateRing ? "ring-4 ring-green-300 dark:ring-green-700 ring-opacity-70" : ""}
                    `}
                    >
                      {/* Animated background */}
                      <div
                        className={`
                        absolute inset-0 bg-gradient-to-br ${gradientClass}
                        transition-all duration-500
                        ${isHovered || open ? "opacity-100" : "opacity-90"}
                      `}
                      ></div>

                      {/* Decorative pattern */}
                      <div className="absolute inset-0 opacity-10">
                        <svg className="w-full h-full" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                          <defs>
                            <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                              <path d="M 10 0 L 0 0 0 10" fill="none" stroke="white" strokeWidth="0.5" />
                            </pattern>
                          </defs>
                          <rect width="100" height="100" fill="url(#grid)" />
                        </svg>
                      </div>

                      {/* User image or initials */}
                      {user?.profilePicture ? (
                        <img
                          src={user.profilePicture || "/placeholder.svg"}
                          alt={user.name || "User"}
                          className={`
                            w-full h-full object-cover z-10
                            transition-all duration-300
                            ${isHovered || open ? "brightness-110" : "brightness-100"}
                          `}
                        />
                      ) : (
                        <span
                          className={`
                          relative z-10 text-white font-bold text-sm 2xl:text-base
                          transition-all duration-300
                          ${isHovered || open ? "tracking-wider" : ""}
                        `}
                        >
                          {getInitials(user?.name)}
                        </span>
                      )}

                      {/* Status indicator */}
                      <div
                        className={`
                        absolute bottom-0 right-0 w-3 h-3 2xl:w-3.5 2xl:h-3.5
                        bg-green-500 border-2 border-white dark:border-gray-800 rounded-full
                        transition-all duration-300
                        ${isHovered || open ? "scale-125" : "scale-100"}
                      `}
                      ></div>
                    </div>

                    {/* Pulse effect on hover */}
                    <div
                      className={`
                      absolute inset-0 rounded-full
                      transition-all duration-500 ease-out
                      ${isHovered || open ? "bg-green-400/20 scale-125" : "bg-transparent scale-0"}
                    `}
                    ></div>
                  </Menu.Button>
                </div>

                <Transition
                  as={Fragment}
                  enter="transition ease-out duration-200"
                  enterFrom="transform opacity-0 scale-95"
                  enterTo="transform opacity-100 scale-100"
                  leave="transition ease-in duration-150"
                  leaveFrom="transform opacity-100 scale-100"
                  leaveTo="transform opacity-0 scale-95"
                >
                  <Menu.Items className="absolute right-0 mt-3 w-64 origin-top-right rounded-xl bg-white dark:bg-gray-800 shadow-2xl ring-1 ring-black/5 focus:outline-none overflow-hidden z-50">
                    {/* User info header */}
                    <div className="px-4 py-3 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-gray-700 dark:to-gray-700 border-b border-gray-100 dark:border-gray-700">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-full bg-gradient-to-br ${gradientClass} flex items-center justify-center`}
                        >
                          {user?.profilePicture ? (
                            <img
                              src={user.profilePicture || "/placeholder.svg"}
                              alt={user.name || "User"}
                              className="w-full h-full object-cover rounded-full"
                            />
                          ) : (
                            <span className="text-white font-bold text-sm">{getInitials(user?.name)}</span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-800 dark:text-white truncate">
                            {user?.name || "User"}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                            {user?.email || "user@example.com"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Menu items */}
                    <div className="p-2">
                      {menuItems.map((item) => (
                        <Menu.Item key={item.id}>
                          {({ active }) => (
                            <button
                              onClick={item.onClick}
                              className={`
                                group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm
                                transition-all duration-150
                                ${active ? "bg-gray-100 dark:bg-gray-700" : ""}
                              `}
                            >
                              <div
                                className={`
                                w-8 h-8 rounded-lg flex items-center justify-center
                                ${active ? "bg-white dark:bg-gray-600" : "bg-gray-50 dark:bg-gray-700"}
                                transition-all duration-150
                              `}
                              >
                                {item.icon}
                              </div>
                              <span className="text-gray-700 dark:text-gray-200">{item.label}</span>
                            </button>
                          )}
                        </Menu.Item>
                      ))}

                      {/* Divider */}
                      <div className="my-1 h-px bg-gray-200 dark:bg-gray-700"></div>

                      {/* Logout button */}
                      <Menu.Item>
                        {({ active }) => (
                          <button
                            onClick={logoutHandler}
                            className={`
                              group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm
                              transition-all duration-150
                              ${active ? "bg-red-50 dark:bg-red-900/20" : ""}
                            `}
                          >
                            <div
                              className={`
                              w-8 h-8 rounded-lg flex items-center justify-center
                              ${active ? "bg-white dark:bg-gray-600" : "bg-gray-50 dark:bg-gray-700"}
                              transition-all duration-150
                            `}
                            >
                              <IoLogOutOutline className="text-red-600 dark:text-red-400 text-lg" />
                            </div>
                            <span className="text-red-600 dark:text-red-400 font-medium">Logout</span>
                          </button>
                        )}
                      </Menu.Item>
                    </div>
                  </Menu.Items>
                </Transition>
              </>
            )
          }}
        </Menu>
      </div>

      <AddUser open={open} setOpen={setOpen} userData={user} />
      <ChangePassword open={openPassword} setOpen={setOpenPassword} />
      <TutorialModal open={openTutorialModal} setOpen={setOpenTutorialModal} />
      <EmployeeModal open={openEmployeeModal} setOpen={setOpenEmployeeModal} userData={user} />
      <ApproveProgressModal open={openApproveRequestModal} setOpen={setOpenApproveRequestModal} userData={user} />

      {/* Add ReviewRequestModal */}
      {openReviewRequestModal && (
        <ReviewRequestModal
          isOpen={openReviewRequestModal}
          onClose={() => setOpenReviewRequestModal(false)}
          userData={user}
        />
      )}
    </>
  )
}

export default UserAvatar
