"use client"

import { useRef } from "react"
import { IoMdClose } from "react-icons/io"
import { useDispatch, useSelector } from "react-redux"
import { Transition } from "@headlessui/react"
import { Fragment } from "react"
import { setOpenSidebar } from "../redux/slices/authSlice"
import Sidebar from "./Sidebar"

const MobileSidebar = () => {
  const { isSidebarOpen } = useSelector((state) => state.auth)
  const mobileMenuRef = useRef(null)
  const dispatch = useDispatch()

  const closeSidebar = () => {
    dispatch(setOpenSidebar(false))
  }

  return (
    <>
      <Transition
        show={isSidebarOpen}
        as={Fragment}
        enter="transition-opacity duration-700"
        enterFrom="opacity-x-10"
        enterTo="opacity-x-100"
        leave="transition-opacity duration-700"
        leaveFrom="opacity-x-100"
        leaveTo="opacity-x-0"
      >
        {(ref) => (
          <div
            ref={(node) => (mobileMenuRef.current = node)}
            className={`md:hidden w-full h-full bg-black/40 transition-transform duration-700 transform fixed top-0 left-0 z-50
             ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
            onClick={(e) => {
              // Only close if clicking the backdrop, not the sidebar itself
              if (e.target === mobileMenuRef.current) {
                closeSidebar()
              }
            }}
          >
            <div
              className="bg-white dark:bg-[#1f1f1f] w-3/4 h-full overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-full flex justify-end px-5 pt-5">
                <button onClick={() => closeSidebar()} className="flex justify-end items-end">
                  <IoMdClose size={25} />
                </button>
              </div>

              <div className="-mt-10">
                <Sidebar isMobile={true} />
              </div>
            </div>
          </div>
        )}
      </Transition>
    </>
  )
}

export default MobileSidebar
