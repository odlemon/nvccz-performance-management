"use client"
import { FaNewspaper, FaArrowsToDot } from "react-icons/fa6"
import { LuClipboardEdit } from "react-icons/lu"
import { MdAdminPanelSettings } from "react-icons/md"

export const StatsCard = ({ stat, hoveredCard, setHoveredCard, animateStats }) => {
  // Map icon string to actual icon component
  const getIcon = (iconName) => {
    switch (iconName) {
      case "FaNewspaper":
        return <FaNewspaper size={24} />
      case "MdAdminPanelSettings":
        return <MdAdminPanelSettings size={24} />
      case "LuClipboardEdit":
        return <LuClipboardEdit size={24} />
      case "FaArrowsToDot":
        return <FaArrowsToDot size={24} />
      default:
        return null
    }
  }

  return (
    <div
      className={`
        relative overflow-hidden rounded-xl bg-white 
        border ${stat.borderColor} shadow-sm hover:shadow-lg 
        transition-all duration-300 cursor-pointer
        ${hoveredCard === stat._id ? `${stat.shadowColor} scale-[1.02]` : ""}
      `}
      onMouseEnter={() => setHoveredCard(stat._id)}
      onMouseLeave={() => setHoveredCard(null)}
    >
      {/* Decorative gradient bar at top */}
      <div className={`h-1.5 w-full bg-gradient-to-r ${stat.gradient}`}></div>

      <div className="p-5">
        {/* Card Header */}
        <div className="flex items-center justify-between mb-3">
          <p className={`text-xs font-bold tracking-wider ${stat.textColor} uppercase`}>{stat.label}</p>
          <div
            className={`
            ${stat.iconBg} p-2.5 rounded-lg ${stat.textColor}
            transform transition-transform duration-300
            ${hoveredCard === stat._id ? "rotate-12 scale-110" : ""}
          `}
          >
            {getIcon(stat.icon)}
          </div>
        </div>

        {/* Card Value */}
        <div className="flex items-baseline">
          <h3
            className={`
              text-4xl font-bold text-gray-800
              ${animateStats ? "animate-pulse" : ""}
            `}
            style={{
              transform: animateStats ? "scale(1.05)" : "scale(1)",
              transition: "transform 0.3s ease-out",
            }}
          >
            {stat.total}
          </h3>

          {/* Show percentage change - this is a placeholder, replace with actual data */}
          {stat._id === "2" && stat.total > 0 && <span className="ml-2 text-sm font-medium text-green-500">+12%</span>}
          {stat._id === "3" && stat.total > 0 && <span className="ml-2 text-sm font-medium text-amber-500">+5%</span>}
        </div>

        {/* Card Description - only visible on hover */}
        <div
          className={`
            mt-2 text-xs text-gray-500 transition-opacity duration-300
            ${hoveredCard === stat._id ? "opacity-100" : "opacity-0"}
          `}
        >
          {stat.description}
        </div>

        {/* Decorative background pattern - subtle and only visible on hover */}
        {hoveredCard === stat._id && (
          <div
            className={`
            absolute -right-6 -bottom-6 w-24 h-24 rounded-full opacity-10
            bg-gradient-to-r ${stat.lightGradient}
          `}
          ></div>
        )}
      </div>
    </div>
  )
}
