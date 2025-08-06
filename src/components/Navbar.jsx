"use client"

import { useEffect, useState } from "react"
import { MdOutlineSearch } from "react-icons/md"
import { useDispatch } from "react-redux"
import { setOpenSidebar } from "../redux/slices/authSlice"
import NotificationPanel from "./NotificationPanel"
import UserAvatar from "./UserAvatar"
import { useLocation, useNavigate, useSearchParams } from "react-router-dom"
import { updateURL } from "../utils"

const Navbar = () => {
  const dispatch = useDispatch()
  const location = useLocation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [searchTerm, setSearchTerm] = useState(searchParams.get("search") || "")

  // Array of paths where search box should be hidden
  const hideSearchPaths = ['/overview', '/team', '/trashed', '/organization', '/my-dashboard']
  
  // Check if current path is in the hideSearchPaths array
  const shouldShowSearch = !hideSearchPaths.includes(location.pathname) && location.pathname !== "/dashboard"

  useEffect(() => {
    if (shouldShowSearch) {
      updateURL({ searchTerm, navigate, location })
    }
  }, [searchTerm, shouldShowSearch])

  const handleSubmit = (e) => {
    e.preventDefault()
    window.location.reload()
  }

  return (
    <div className="sticky z-10 top-0 left-0 right-0 w-full backdrop-blur-md bg-white/80 dark:bg-[#1f1f1f]/90 border-b border-gray-200/50 dark:border-gray-800/50 shadow-sm">
      <div className="flex justify-between items-center px-2 sm:px-4 py-3 2xl:py-4 w-full max-w-[100vw] mx-auto">
        <div className="flex gap-2 sm:gap-4 items-center">
          <div className="relative">
            <button
              onClick={() => dispatch(setOpenSidebar(true))}
              className="relative overflow-hidden text-2xl text-gray-700 dark:text-gray-300 block md:hidden
                         hover:text-green-500 dark:hover:text-green-400 transition-colors duration-300
                         w-10 h-10 flex items-center justify-center rounded-lg
                         hover:bg-green-50 dark:hover:bg-green-900/30"
            >
              <span className="relative z-10">☰</span>
            </button>
          </div>

          {shouldShowSearch && (
            <form
              onSubmit={handleSubmit}
              className="w-full max-w-[180px] sm:max-w-[220px] md:max-w-[260px] lg:w-64 2xl:w-[400px] 
                         flex items-center py-2 px-2 sm:px-4 gap-2
                         rounded-full bg-gray-50 dark:bg-gray-800/60
                         border border-gray-200/70 dark:border-gray-700/70
                         shadow-sm hover:shadow transition-all duration-300
                         focus-within:border-green-400 dark:focus-within:border-green-600
                         focus-within:ring-2 focus-within:ring-green-200 dark:focus-within:ring-green-800/30"
            >
              <MdOutlineSearch className="text-green-500 dark:text-green-400 text-xl flex-shrink-0" />

              <input
                onChange={(e) => setSearchTerm(e.target.value)}
                value={searchTerm}
                type="text"
                placeholder="Search..."
                className="flex-1 w-full min-w-0 outline-none bg-transparent placeholder:text-gray-400 
                           text-gray-800 dark:text-gray-200 caret-green-500 text-sm sm:text-base"
              />
            </form>
          )}
        </div>

        <div className="flex gap-2 sm:gap-3 items-center">
          <div
            className="relative flex items-center justify-center w-10 h-10
                       bg-gray-50 dark:bg-gray-800/60 
                       rounded-full border border-gray-200/70 dark:border-gray-700/70
                       shadow-sm hover:shadow hover:border-green-400 dark:hover:border-green-600
                       transition-all duration-300"
          >
            <div className="flex items-center justify-center w-full h-full">
              <NotificationPanel />
            </div>
          </div>

          <div
            className="relative flex items-center justify-center w-10 h-10
                       bg-gray-50 dark:bg-gray-800/60 
                       rounded-full border border-gray-200/70 dark:border-gray-700/70
                       shadow-sm hover:shadow hover:border-green-400 dark:hover:border-green-600
                       transition-all duration-300"
          >
            <div className="flex items-center justify-center w-full h-full">
              <UserAvatar />
            </div>
          </div>
        </div>
      </div>
      <style jsx global>{`
        body {
          overflow-x: hidden;
        }
      `}</style>
    </div>
  )
}

export default Navbar