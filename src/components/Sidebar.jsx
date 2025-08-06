"use client"

import { useState } from "react"
import clsx from "clsx"
import { FaTasks, FaTrashAlt, FaUsers, FaProjectDiagram } from "react-icons/fa"
import {
  MdDashboard,
  MdTableChart,
  MdOutlinePendingActions,
  MdTaskAlt,
  MdSettings,
  MdAccountCircle,
  MdKeyboardArrowRight,
} from "react-icons/md"
import { useDispatch, useSelector } from "react-redux"
import { Link, useLocation } from "react-router-dom"
import { setOpenSidebar } from "../redux/slices/authSlice"
import logo from "../assets/logo.jpg"
import BranchProgressModal from "./BranchProgressModal"
import { usePermissions } from "../utils/PermissionsContext"

const linkCategories = [
  {
    title: "Overview",
    links: [
      {
        label: "Organization Overview",
        link: "/overview",
        icon: <MdTableChart />,
        permission: "can access organisation dashboard",
      },
      {
        label: "Dashboard",
        link: "/dashboard",
        icon: <MdDashboard />,
        permission: "view dashboard",
      },
      {
        label: "My Dashboard",
        link: "/my-dashboard",
        icon: <MdDashboard />,
        permission: "can view personal dashboard",
      },
    ],
  },
  {
    title: "Objectives",
    links: [
      {
        label: "Department Objectives",
        link: "/tasks",
        icon: <FaTasks />,
        permission: "can view tasks",
      },
      {
        label: "My Objectives",
        link: "/objectives/",
        icon: <MdAccountCircle />,
        permission: "can view tasks",
      },
    ],
  },
  {
    title: "Status",
    links: [
      {
        label: "Completed",
        link: "/completed/completed",
        icon: <MdTaskAlt />,
        permission: "can view tasks",
      },
      {
        label: "In Progress",
        link: "/in-progress/in progress",
        icon: <MdOutlinePendingActions />,
        permission: "can view tasks",
      },
      {
        label: "To Do",
        link: "/todo/todo",
        icon: <MdOutlinePendingActions />,
        permission: "can view tasks",
      },
      {
        label: "Overdue",
        link: "/overdue/overdue",
        icon: <MdOutlinePendingActions />,
        permission: "can view tasks",
      },
    ],
  },
  {
    title: "Team & Management",
    links: [
      {
        label: "Branch Progress",
        link: "/taeam",
        icon: <FaProjectDiagram />,
        permission: "can update branch progress",
      },
      {
        label: "Team",
        link: "/team",
        icon: <FaUsers />,
        permission: "can view team list",
      },
      {
        label: "Trash",
        link: "/trashed",
        icon: <FaTrashAlt />,
        permission: "can delete task",
      },
    ],
  },
]

// Flatten the categories for permission filtering
const linkData = linkCategories.flatMap((category) => category.links)

const Sidebar = ({ isMobile = false }) => {
  const [isBranchProgressModalOpen, setBranchProgressModalOpen] = useState(false)
  const [hoveredLink, setHoveredLink] = useState(null)
  const { user } = useSelector((state) => state.auth)
  const dispatch = useDispatch()
  const location = useLocation()
  const path = location.pathname.split("/")[1]

  const { permissions } = usePermissions()

  const closeSidebar = () => {
    dispatch(setOpenSidebar(false))
  }

  // Filter links based on user permissions
  const filteredLinks = linkData.filter(
    (link) =>
      !link.permission || // If no permission is required, show the link
      permissions.includes(link.permission) ||
      (link.permission === "view dashboard" && permissions.includes("can view dashboard")) ||
      (link.permission === "can view dashboard" && permissions.includes("view dashboard")), // Check if user has the required permission
  )

  // Limit links for non-admin users
  const sidebarLinks = user?.isAdmin ? filteredLinks : filteredLinks.slice(0, 15)

  // Filter categories to only show those with visible links
  const visibleCategories = linkCategories
    .map((category) => ({
      ...category,
      links: category.links.filter(
        (link) =>
          !link.permission ||
          permissions.includes(link.permission) ||
          (link.permission === "view dashboard" && permissions.includes("can view dashboard")) ||
          (link.permission === "can view dashboard" && permissions.includes("view dashboard")),
      ),
    }))
    .filter((category) => category.links.length > 0)

  const NavLink = ({ el }) => {
    const handleClick = () => {
      if (el.label === "Branch Progress") {
        setBranchProgressModalOpen(true)
      } else {
        closeSidebar()
      }
    }

    const isActive = path === el.link.split("/")[1]
    const isHovered = hoveredLink === el.label

    return (
      <Link
        onClick={handleClick}
        to={el.label !== "Branch Progress" ? el.link : "#"}
        className={clsx(
          "w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-gray-700 dark:text-gray-300",
          "transition-all duration-200 text-sm font-medium relative group",
          "hover:bg-green-50 dark:hover:bg-green-900/20 hover:text-green-600 dark:hover:text-green-400",
          isActive
            ? "bg-gradient-to-r from-green-500 to-green-400 text-white hover:from-green-600 hover:to-green-500 hover:text-white dark:hover:text-white shadow-md"
            : "bg-transparent",
        )}
        onMouseEnter={() => setHoveredLink(el.label)}
        onMouseLeave={() => setHoveredLink(null)}
      >
        <span
          className={clsx(
            "text-xl flex-shrink-0 transition-transform duration-200",
            isActive ? "text-white" : "text-green-500 dark:text-green-400",
            (isHovered || isActive) && "scale-110",
          )}
        >
          {el.icon}
        </span>
        <span className="transition-all duration-200">{el.label}</span>

        {/* Subtle indicator for active link */}
        {isActive && (
          <span className="absolute right-3 text-white">
            <MdKeyboardArrowRight />
          </span>
        )}

        {/* Subtle hover effect */}
        {!isActive && (
          <span
            className={`absolute inset-0 rounded-lg bg-green-100/0 dark:bg-green-900/0 transition-all duration-300 ${
              isHovered ? "bg-green-100/30 dark:bg-green-900/10" : ""
            }`}
          />
        )}
      </Link>
    )
  }

  return (
    <div
      className={`h-screen flex flex-col bg-white/90 dark:bg-[#1f1f1f]/95 backdrop-blur-md border-r border-gray-200/50 dark:border-gray-800/50 shadow-sm ${isMobile ? "pb-20" : ""}`}
    >
      {/* Logo Section with subtle animation */}
      <div className="p-5 flex items-center justify-center">
        <div className="bg-white dark:bg-gray-800 p-3 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 transition-all duration-300 hover:shadow-md">
          <img src={logo || "/placeholder.svg"} alt="TaskMe Logo" className="w-20 h-12 object-contain" />
        </div>
      </div>

      {/* Fancy Divider */}
      <div className="mx-6 h-px bg-gradient-to-r from-transparent via-green-200 dark:via-green-800/30 to-transparent" />

      {/* Navigation Links with Categories */}
      <div className="flex-1 overflow-y-auto py-4 px-4 space-y-6 scrollbar-thin scrollbar-thumb-green-200 dark:scrollbar-thumb-green-900 scrollbar-track-transparent">
        {visibleCategories.map((category, index) => (
          <div key={index} className="space-y-1.5">
            <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider px-4 mb-2">
              {category.title}
            </h3>
            {category.links
              .filter(
                (link) =>
                  !link.permission ||
                  permissions.includes(link.permission) ||
                  (link.permission === "view dashboard" && permissions.includes("can view dashboard")) ||
                  (link.permission === "can view dashboard" && permissions.includes("view dashboard")),
              )
              .map((link) => (
                <NavLink el={link} key={link.label} />
              ))}
          </div>
        ))}
      </div>

      {/* Organization Settings - Ensure visibility on mobile */}
      {permissions.includes("can view team list") && (
        <div className={`p-4 mt-auto ${isMobile ? "mb-16" : ""}`}>
          <div className="mx-2 h-px bg-gradient-to-r from-transparent via-green-200 dark:via-green-800/30 to-transparent mb-4" />
          <Link
            onClick={closeSidebar}
            to="/organization"
            className={clsx(
              "flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 dark:text-gray-300",
              "transition-all duration-200 text-sm font-medium relative",
              "hover:bg-green-50 dark:hover:bg-green-900/20 hover:text-green-600 dark:hover:text-green-400",
              path === "organization"
                ? "bg-gradient-to-r from-green-500 to-green-400 text-white hover:from-green-600 hover:to-green-500 hover:text-white dark:hover:text-white shadow-md"
                : "bg-transparent border border-gray-100 dark:border-gray-800",
            )}
          >
            <span
              className={clsx("text-xl", path === "organization" ? "text-white" : "text-green-500 dark:text-green-400")}
            >
              <MdSettings />
            </span>
            <span>Organization</span>

            {path === "organization" && (
              <span className="absolute right-3 text-white">
                <MdKeyboardArrowRight />
              </span>
            )}
          </Link>
        </div>
      )}

      {/* BranchProgressModal */}
      <BranchProgressModal open={isBranchProgressModalOpen} setOpen={setBranchProgressModalOpen} />
    </div>
  )
}

export default Sidebar
