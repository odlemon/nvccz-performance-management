"use client"

import { Popover, Transition } from "@headlessui/react"
import moment from "moment"
import { Fragment, useState } from "react"
import { BiSolidMessageRounded } from "react-icons/bi"
import { HiBellAlert } from "react-icons/hi2"
import { IoIosNotificationsOutline } from "react-icons/io"
import { Link } from "react-router-dom"
import { useGetNotificationsQuery, useMarkNotiAsReadMutation } from "../redux/slices/api/userApiSlice"
import ViewNotification from "./ViewNotification"

const ICONS = {
  alert: <HiBellAlert className="h-5 w-5 text-amber-600 group-hover:text-amber-700 transition-colors duration-200" />,
  message: (
    <BiSolidMessageRounded className="h-5 w-5 text-green-600 group-hover:text-green-700 transition-colors duration-200" />
  ),
}

export default function NotificationPanel() {
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState(null)

  const { data, refetch } = useGetNotificationsQuery()
  const [markAsRead] = useMarkNotiAsReadMutation()

  const viewHandler = (el) => {
    setSelected(el)
    readHandler("one", el._id)
    setOpen(true)
  }

  const readHandler = async (type, id) => {
    await markAsRead({ type, id }).unwrap()
    refetch()
  }

  const callsToAction = [
    { name: "Cancel", href: "#", icon: "" },
    {
      name: "Mark All Read",
      href: "#",
      icon: "",
      onClick: () => readHandler("all", ""),
    },
  ]

  return (
    <>
      <Popover className="relative">
        <Popover.Button className="inline-flex items-center outline-none group">
          <div className="w-10 h-10 flex items-center justify-center text-gray-700 dark:text-gray-200 relative rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200 group-hover:scale-105">
            <IoIosNotificationsOutline className="text-2xl transition-transform duration-200 group-hover:rotate-12" />
            {data?.length > 0 && (
              <span className="absolute -top-1 -right-1 text-center text-xs text-white font-bold w-5 h-5 rounded-full bg-gradient-to-r from-red-500 to-red-600 shadow-lg border-2 border-white dark:border-gray-900 flex items-center justify-center animate-pulse">
                {data?.length > 99 ? "99+" : data?.length}
              </span>
            )}
          </div>
        </Popover.Button>

        <Transition
          as={Fragment}
          enter="transition ease-out duration-300"
          enterFrom="opacity-0 translate-y-2 scale-95"
          enterTo="opacity-100 translate-y-0 scale-100"
          leave="transition ease-in duration-200"
          leaveFrom="opacity-100 translate-y-0 scale-100"
          leaveTo="opacity-0 translate-y-2 scale-95"
        >
          <Popover.Panel className="absolute -right-16 md:-right-2 z-50 mt-3 flex w-screen max-w-max px-4">
            {({ close }) =>
              data?.length > 0 ? (
                <div className="w-screen max-w-sm md:max-w-md flex-auto overflow-hidden rounded-2xl bg-white dark:bg-gray-900 shadow-2xl ring-1 ring-black/5 dark:ring-white/10 border border-gray-200 dark:border-gray-700">
                  {/* Header */}
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-gray-800 dark:to-gray-800 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Notifications</h3>
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                        {data?.length} new
                      </span>
                    </div>
                  </div>

                  {/* Notificatiogghhghgns List */}
                  <div className="max-h-96 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600">
                    <div className="p-2">
                      {data?.slice(0, 5).map((item, index) => (
                        <div
                          key={item._id + index}
                          className="group relative flex gap-x-4 rounded-xl p-4 hover:bg-gradient-to-r hover:from-gray-50 hover:to-green-50 dark:hover:from-gray-800 dark:hover:to-gray-700 transition-all duration-200 cursor-pointer border border-transparent hover:border-green-200 dark:hover:border-gray-600 mb-2 last:mb-0"
                          onClick={() => viewHandler(item)}
                        >
                          <div className="mt-1 h-10 w-10 flex items-center justify-center rounded-xl bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 group-hover:from-white group-hover:to-gray-50 dark:group-hover:from-gray-600 dark:group-hover:to-gray-500 transition-all duration-200 shadow-sm group-hover:shadow-md">
                            {ICONS[item.notiType]}
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2 mb-2">
                              <div className="flex items-center gap-2">
                                <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200 capitalize">
                                  {item.notiType}
                                </span>
                                <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                                  {moment(item.createdAt).fromNow()}
                                </span>
                              </div>
                              <div className="w-2 h-2 rounded-full bg-green-500 group-hover:bg-green-600 transition-colors duration-200"></div>
                            </div>
                            <p className="text-sm text-gray-700 dark:text-gray-300 line-clamp-2 leading-relaxed group-hover:text-gray-900 dark:group-hover:text-white transition-colors duration-200">
                              {item.text}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Footer Actions */}
                  <div className="grid grid-cols-2 divide-x divide-gray-200 dark:divide-gray-700 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
                    {callsToAction.map((item, index) => (
                      <Link
                        key={item.name}
                        onClick={item?.onClick ? () => item.onClick() : () => close()}
                        className={`flex items-center justify-center gap-x-2.5 p-4 font-semibold text-sm transition-all duration-200 ${
                          index === 0
                            ? "text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                            : "text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 hover:bg-green-50 dark:hover:bg-green-900/20"
                        } ${index === 0 ? "rounded-bl-2xl" : "rounded-br-2xl"}`}
                      >
                        {item.name}
                      </Link>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="w-screen max-w-sm flex-auto overflow-hidden rounded-2xl bg-white dark:bg-gray-900 shadow-2xl ring-1 ring-black/5 dark:ring-white/10 border border-gray-200 dark:border-gray-700">
                  <div className="p-8 text-center">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-50 dark:bg-gray-800 flex items-center justify-center">
                      <IoIosNotificationsOutline className="text-3xl text-green-400 dark:text-green-500" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No notifications</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      You're all caught up! Check back later for new updates.
                    </p>
                  </div>
                </div>
              )
            }
          </Popover.Panel>
        </Transition>
      </Popover>
      <ViewNotification open={open} setOpen={setOpen} el={selected} />
    </>
  )
}
