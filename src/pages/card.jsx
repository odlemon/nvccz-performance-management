import clsx from "clsx"
import { FaNewspaper } from "react-icons/fa"
import { FaArrowsToDot } from "react-icons/fa6"
import { LuClipboardEdit } from "react-icons/lu"
import { MdAdminPanelSettings } from "react-icons/md"

export const Card = ({ label, count, bg, icon }) => {
  // Map icon string to actual icon component
  const renderIcon = () => {
    switch (icon) {
      case "FaNewspaper":
        return <FaNewspaper />
      case "MdAdminPanelSettings":
        return <MdAdminPanelSettings />
      case "LuClipboardEdit":
        return <LuClipboardEdit />
      case "FaArrowsToDot":
        return <FaArrowsToDot />
      default:
        return null
    }
  }

  return (
    <div className="w-full h-32 bg-white p-5 shadow-md rounded-md flex items-center justify-between">
      <div className="h-full flex flex-1 flex-col justify-between">
        <p className="text-base text-gray-600">{label}</p>
        <span className="text-2xl font-semibold">{count}</span>
      </div>
      <div className={clsx("w-10 h-10 rounded-full flex items-center justify-center text-white", bg)}>
        {renderIcon()}
      </div>
    </div>
  )
}

