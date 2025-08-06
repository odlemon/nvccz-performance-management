"use client"

import { Listbox, Transition } from "@headlessui/react"
import { Fragment, useEffect, useState, useRef } from "react"
import { BsChevronExpand } from "react-icons/bs"
import { MdCheck } from "react-icons/md"
import { useGetTeamListsQuery } from "../../redux/slices/api/userApiSlice.js"
import { getInitials } from "../../utils/index.js"
import { Search, X, Users } from "lucide-react"

export default function UserList({ team = [], setTeam, branch, selectedUsers = [], setSelectedUsers }) {
  const { data: users, isLoading } = useGetTeamListsQuery({ search: "" })

  const [filteredUsers, setFilteredUsers] = useState([])
  const [searchTerm, setSearchTerm] = useState("")
  const searchInputRef = useRef(null)
  const [isOpen, setIsOpen] = useState(false)

  // Handle selection changes
  const handleChange = (newSelectedUsers) => {
    console.log("New selection:", newSelectedUsers)
    setSelectedUsers(newSelectedUsers)
    setTeam(newSelectedUsers.map((user) => user._id))
  }

  // Handle removing a user from selection
  const handleRemoveUser = (userId) => {
    const newSelection = selectedUsers.filter((user) => user._id !== userId)
    handleChange(newSelection)
  }

  useEffect(() => {
    if (!users) return

    // First, set all available users for the dropdown
    const filtered = users.filter((user) => user.branch === branch)
    setFilteredUsers(filtered)
    console.log("Available users:", filtered)

    // Then handle team selection
    if (team && team.length > 0) {
      let teamIds

      // If team is array of objects, extract ids
      if (typeof team[0] === "object" && team[0]?._id) {
        teamIds = team.map((user) => user._id)
        // Use the full user objects directly if available
        setSelectedUsers(team)
      } else {
        teamIds = team
        const teamUsers = filtered.filter((user) => teamIds.includes(user._id))
        setSelectedUsers(teamUsers)
      }

      console.log("Setting selected users with IDs:", teamIds)
    }
  }, [users, branch, team])

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      setTimeout(() => {
        searchInputRef.current.focus()
      }, 100)
    }
  }, [isOpen])

  // Filter users based on search term
  const searchFilteredUsers = filteredUsers.filter(
    (user) =>
      user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  // Get selected user names for display
  const getSelectedUserNames = () => {
    if (selectedUsers.length === 0) return "Select team members"
    if (selectedUsers.length === 1) return selectedUsers[0].name
    if (selectedUsers.length === 2) return `${selectedUsers[0].name} and ${selectedUsers[1].name}`
    return `${selectedUsers[0].name} and ${selectedUsers.length - 1} others`
  }

  if (isLoading) {
    return <div className="text-gray-500">Loading...</div>
  }

  return (
    <div className="w-full space-y-4">
      <p className="text-sm font-medium text-gray-700 mb-2">Assign Objective To:</p>

      <Listbox
        value={selectedUsers}
        onChange={handleChange}
        multiple
        as="div"
        className="relative"
        onOpen={() => setIsOpen(true)}
        onClose={() => {
          setIsOpen(false)
          setSearchTerm("")
        }}
      >
        {({ open }) => (
          <>
            <Listbox.Button
              className={`w-full flex items-center justify-between p-3 rounded-lg border ${
                open ? "border-green-500 ring-2 ring-green-500/20" : "border-gray-300 hover:border-gray-400"
              } bg-white text-left transition-all duration-200`}
            >
              <div className="flex items-center">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-green-500/20 to-green-400/20 flex items-center justify-center mr-3">
                  <Users className="text-green-500 w-4 h-4" />
                </div>
                <span className={selectedUsers.length > 0 ? "font-medium text-gray-800" : "text-gray-500"}>
                  {getSelectedUserNames()}
                </span>
              </div>
              <div className="flex items-center">
                {selectedUsers.length > 0 && (
                  <span className="bg-gradient-to-r from-green-500 to-green-400 text-white text-xs font-medium rounded-full w-6 h-6 flex items-center justify-center mr-2">
                    {selectedUsers.length}
                  </span>
                )}
                <BsChevronExpand
                  className={`h-5 w-5 text-gray-400 transition-transform duration-200 ${
                    open ? "transform rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </div>
            </Listbox.Button>

            <Transition
              as={Fragment}
              leave="transition ease-in duration-100"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
              afterEnter={() => searchInputRef.current?.focus()}
            >
              <Listbox.Options
                className="absolute z-10 mt-1 w-full bg-white rounded-lg border border-gray-200 shadow-lg overflow-hidden focus:outline-none"
                static
              >
                {/* Search Bar */}
                <div className="sticky top-0 bg-white p-2 border-b border-gray-100">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      ref={searchInputRef}
                      type="text"
                      placeholder="Search team members..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 rounded-md border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 text-sm"
                      style={{ outline: "none" }}
                      onClick={(e) => e.stopPropagation()}
                    />
                    {searchTerm && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          setSearchTerm("")
                        }}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* User List with improved scrolling */}
                <div
                  className="overflow-y-auto max-h-[250px]"
                  style={{
                    scrollbarWidth: "thin",
                    scrollbarColor: "#d1d5db #f3f4f6",
                  }}
                >
                  {searchFilteredUsers.length > 0 ? (
                    searchFilteredUsers.map((user) => {
                      const isSelected = selectedUsers.some((selected) => selected._id === user._id)
                      return (
                        <Listbox.Option
                          key={user._id}
                          className={({ active }) =>
                            `relative cursor-default select-none py-2.5 pl-10 pr-4 ${
                              active ? "bg-gray-50" : ""
                            } ${isSelected ? "bg-gradient-to-r from-green-500/10 to-green-400/10" : ""}`
                          }
                          value={user}
                        >
                          {({ active }) => (
                            <>
                              <div
                                className={`flex items-center gap-2 ${
                                  isSelected ? "font-medium text-green-500" : "font-normal text-gray-900"
                                }`}
                              >
                                <div
                                  className={`w-8 h-8 rounded-full text-white flex items-center justify-center ${
                                    isSelected ? "bg-gradient-to-r from-green-500 to-green-400" : "bg-violet-600"
                                  }`}
                                >
                                  <span className="text-center text-xs">{getInitials(user.name)}</span>
                                </div>
                                <div>
                                  <div className="font-medium">{user.name}</div>
                                  {user.email && <div className="text-xs text-gray-500">{user.email}</div>}
                                </div>
                              </div>
                              {isSelected ? (
                                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-green-500">
                                  <MdCheck className="h-5 w-5" aria-hidden="true" />
                                </span>
                              ) : null}
                            </>
                          )}
                        </Listbox.Option>
                      )
                    })
                  ) : (
                    <div className="px-3 py-4 text-center text-gray-500">
                      {searchTerm
                        ? `No team members found matching "${searchTerm}"`
                        : "No team members available for this branch"}
                    </div>
                  )}
                </div>
              </Listbox.Options>
            </Transition>
          </>
        )}
      </Listbox>

      {/* Selected Team Members */}
      {selectedUsers.length > 0 && (
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Selected Team Members</label>
          <div className="bg-gray-50 rounded-lg border border-gray-200 p-2">
            <div className="flex flex-wrap gap-2">
              {selectedUsers.map((user) => (
                <div
                  key={user._id}
                  className="flex items-center bg-white rounded-full pl-1 pr-2 py-1 border border-gray-200 shadow-sm"
                >
                  <div className="w-6 h-6 rounded-full overflow-hidden mr-1.5 flex-shrink-0 bg-gradient-to-r from-green-500 to-green-400 text-white flex items-center justify-center">
                    <span className="text-xs font-medium">{getInitials(user.name)}</span>
                  </div>
                  <span className="text-sm font-medium">{user.name}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveUser(user._id)}
                    className="ml-1.5 text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
