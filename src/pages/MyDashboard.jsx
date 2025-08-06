"use client"

import { useEffect, useState } from "react"
import { Loading } from "../components"
import { useGetMyDasboardStatsQuery } from "../redux/slices/api/taskApiSlice"
import { useSelector } from "react-redux"
import moment from "moment"
import { StatsCard } from "./components/stats-card"
import { Link } from "react-router-dom"

const MyDashboard = () => {
  const { user } = useSelector((state) => state.auth)
  const { data, isLoading, error, refetch } = useGetMyDasboardStatsQuery(user?._id, {
    skip: !user?._id, // Skip the query if user ID is not available
  })

  const [animateStats, setAnimateStats] = useState(false)
  const [hoveredCard, setHoveredCard] = useState(null)

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" })
  }, [])

  // Trigger animation when data loads
  useEffect(() => {
    if (data) {
      setAnimateStats(true)
      const timer = setTimeout(() => setAnimateStats(false), 500)
      return () => clearTimeout(timer)
    }
  }, [data])

  if (isLoading) {
    return (
      <div className="py-10">
        <Loading />
      </div>
    )
  }

  // Replace the stats calculation section with:
  const userTasks = data?.userTasks || {
    total: 0,
    completed: 0,
    inProgress: 0,
    todo: 0,
    overdue: 0,
  }

  // Update the stats array to use userTasks directly:
  const stats = [
    {
      _id: "1",
      label: "TOTAL OBJECTIVES",
      total: userTasks.total,
      icon: "FaNewspaper",
      bg: "bg-[#1d4ed8]",
      gradient: "from-blue-600 to-blue-500",
      lightGradient: "from-blue-50 to-blue-100",
      textColor: "text-blue-700",
      iconBg: "bg-blue-100",
      borderColor: "border-blue-200",
      shadowColor: "shadow-blue-100",
      description: "All your assigned objectives",
    },
    {
      _id: "2",
      label: "COMPLETED OBJECTIVES",
      total: userTasks.completed,
      icon: "MdAdminPanelSettings",
      bg: "bg-[#0f766e]",
      gradient: "from-teal-600 to-teal-500",
      lightGradient: "from-teal-50 to-teal-100",
      textColor: "text-teal-700",
      iconBg: "bg-teal-100",
      borderColor: "border-teal-200",
      shadowColor: "shadow-teal-100",
      description: "Successfully completed objectives",
    },
    {
      _id: "3",
      label: "OBJECTIVES IN PROGRESS",
      total: userTasks.inProgress,
      icon: "LuClipboardEdit",
      bg: "bg-[#f59e0b]",
      gradient: "from-amber-600 to-amber-500",
      lightGradient: "from-amber-50 to-amber-100",
      textColor: "text-amber-700",
      iconBg: "bg-amber-100",
      borderColor: "border-amber-200",
      shadowColor: "shadow-amber-100",
      description: "Currently active objectives",
    },
    {
      _id: "4",
      label: "TO DOS",
      total: userTasks.todo,
      icon: "FaArrowsToDot",
      bg: "bg-[#be185d]",
      gradient: "from-pink-600 to-pink-500",
      lightGradient: "from-pink-50 to-pink-100",
      textColor: "text-pink-700",
      iconBg: "bg-pink-100",
      borderColor: "border-pink-200",
      shadowColor: "shadow-pink-100",
      description: "Pending objectives to be started",
    },
    {
      _id: "5",
      label: "OVERDUE OBJECTIVES",
      total: userTasks.overdue,
      icon: "FaExclamationTriangle",
      bg: "bg-[#dc2626]",
      gradient: "from-red-600 to-red-500",
      lightGradient: "from-red-50 to-red-100",
      textColor: "text-red-700",
      iconBg: "bg-red-100",
      borderColor: "border-red-200",
      shadowColor: "shadow-red-100",
      description: "Objectives past their due date",
    },
  ]

  // Update the progress calculation:
  const totalTasks = userTasks.total
  const completedTasks = userTasks.completed
  const overdueTasks = userTasks.overdue

  const progressPercentage = totalTasks > 0 ? (completedTasks / totalTasks) * 100 - (overdueTasks / totalTasks) * 50 : 0

  return (
    <div className="py-6">
      <div className="flex items-center justify-between mb-4">
        <p className="text-3xl font-semibold text-gray-600">
          Good {moment().hour() < 12 ? "morning" : moment().hour() < 18 ? "afternoon" : "evening"},{" "}
          <span id="name" className="text-gray-900">
            {user?.name}
          </span>
          <br />
          <span className="text-lg text-gray-500">This is your personal dashboard</span>
        </p>
      </div>

      {/* Personal Objectives Overview Section */}
      <div className="w-full bg-white p-6 shadow-md rounded-xl mt-5 relative border border-gray-100">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <h4 className="text-xl text-gray-700 font-bold flex items-center">
            <span className="inline-block w-2 h-6 bg-green-500 rounded-full mr-2"></span>
            My Objectives Overview
          </h4>
        </div>

        {/* Enhanced Stats Cards */}
        <div className="grid w-full gap-5 md:grid-cols-2 lg:grid-cols-5">
          {stats?.map((stat) => (
            <StatsCard
              key={stat._id}
              stat={stat}
              hoveredCard={hoveredCard}
              setHoveredCard={setHoveredCard}
              animateStats={animateStats}
            />
          ))}
        </div>

        {/* Enhanced Progress Bar */}
        <div className="mt-6 pt-4 border-t border-gray-100">
          <div className="flex justify-between items-center mb-2">
            <p className="text-sm font-medium text-gray-600">Overall Progress</p>
            <p className={`text-sm font-bold ${progressPercentage >= 0 ? "text-green-600" : "text-red-500"}`}>
              {Math.round(progressPercentage)}%
            </p>
          </div>

          {/* Enhanced progress bar with glass effect and gradient */}
          <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden backdrop-blur-sm p-0.5 border border-gray-200">
            <div
              className={`h-full rounded-full ${
                progressPercentage >= 70
                  ? "bg-gradient-to-r from-green-500 to-green-400"
                  : progressPercentage >= 40
                    ? "bg-gradient-to-r from-amber-500 to-amber-400"
                    : progressPercentage >= 0
                      ? "bg-gradient-to-r from-orange-500 to-orange-400"
                      : "bg-gradient-to-r from-red-500 to-red-400"
              }`}
              style={{
                width: `${Math.max(0, Math.min(100, Math.abs(progressPercentage)))}%`,
                transition: "width 0.8s ease-out",
                boxShadow: "inset 0 2px 4px rgba(0,0,0,0.1)",
              }}
            />
          </div>
        </div>

        {/* Motivational Section */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Daily Motivation Card */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-100 p-6 rounded-xl border border-blue-200 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-20 h-20 bg-blue-200 rounded-full -mr-10 -mt-10 opacity-50"></div>
            <div className="absolute bottom-0 left-0 w-16 h-16 bg-indigo-200 rounded-full -ml-8 -mb-8 opacity-30"></div>
            <div className="relative z-10">
              <h3 className="text-lg font-semibold text-blue-800 mb-3 flex items-center">
                <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                Daily Motivation
              </h3>
              <p className="text-blue-700 text-sm leading-relaxed mb-4">
                "Success is not final, failure is not fatal: it is the courage to continue that counts."
              </p>
              <div className="flex items-center text-xs text-blue-600">
                <span className="w-1 h-1 bg-blue-400 rounded-full mr-2"></span>
                Keep pushing forward, {user?.name?.split(" ")[0]}!
              </div>
            </div>
          </div>

          {/* Quick Actions Card */}
          <div className="bg-gradient-to-br from-green-50 to-emerald-100 p-6 rounded-xl border border-green-200 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-green-200 rounded-full -mr-12 -mt-12 opacity-40"></div>
            <div className="relative z-10">
              <h3 className="text-xl font-semibold text-green-800 mb-6 flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                Quick Actions
              </h3>
              <div className="space-y-4">
                <Link
                  to="/objectives"
                  className="block w-full text-left p-4 bg-white bg-opacity-70 rounded-xl border border-green-200 hover:bg-opacity-90 hover:shadow-md transition-all duration-300 group transform hover:-translate-y-1"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center group-hover:bg-green-200 transition-colors duration-200">
                        <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 8l2 2 4-4"
                          />
                        </svg>
                      </div>
                      <div>
                        <span className="text-base font-semibold text-green-700 block">My Objectives</span>
                        <span className="text-sm text-green-600">View and manage your objectives</span>
                      </div>
                    </div>
                    <span className="text-green-500 group-hover:translate-x-2 transition-transform duration-200 text-xl">
                      →
                    </span>
                  </div>
                </Link>

                <Link
                  to="/tasks"
                  className="block w-full text-left p-4 bg-white bg-opacity-70 rounded-xl border border-green-200 hover:bg-opacity-90 hover:shadow-md transition-all duration-300 group transform hover:-translate-y-1"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors duration-200">
                        <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                          />
                        </svg>
                      </div>
                      <div>
                        <span className="text-base font-semibold text-green-700 block">All Objectives</span>
                        <span className="text-sm text-green-600">Browse department objectives</span>
                      </div>
                    </div>
                    <span className="text-green-500 group-hover:translate-x-2 transition-transform duration-200 text-xl">
                      →
                    </span>
                  </div>
                </Link>
              </div>
            </div>
          </div>

          {/* Productivity Tips Section */}
          <div className="mt-6 bg-gradient-to-r from-purple-50 to-pink-50 p-6 rounded-xl border border-purple-200 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-200 rounded-full -mr-16 -mt-16 opacity-30"></div>
            <div className="absolute bottom-0 left-0 w-20 h-20 bg-pink-200 rounded-full -ml-10 -mb-10 opacity-40"></div>
            <div className="relative z-10">
              <h3 className="text-lg font-semibold text-purple-800 mb-4 flex items-center">
                <span className="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>
                Today's Productivity Tip
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white bg-opacity-60 p-4 rounded-lg border border-purple-100">
                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center mb-3">
                    <span className="text-purple-600 text-sm">🎯</span>
                  </div>
                  <h4 className="font-medium text-purple-800 text-sm mb-2">Focus Time</h4>
                  <p className="text-purple-600 text-xs">
                    Use the Pomodoro technique: 25 minutes focused work, 5 minutes break.
                  </p>
                </div>
                <div className="bg-white bg-opacity-60 p-4 rounded-lg border border-purple-100">
                  <div className="w-8 h-8 bg-pink-100 rounded-full flex items-center justify-center mb-3">
                    <span className="text-pink-600 text-sm">📝</span>
                  </div>
                  <h4 className="font-medium text-purple-800 text-sm mb-2">Prioritize</h4>
                  <p className="text-purple-600 text-xs">
                    Start with your most important task when your energy is highest.
                  </p>
                </div>
                <div className="bg-white bg-opacity-60 p-4 rounded-lg border border-purple-100">
                  <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center mb-3">
                    <span className="text-indigo-600 text-sm">⚡</span>
                  </div>
                  <h4 className="font-medium text-purple-800 text-sm mb-2">Energy</h4>
                  <p className="text-purple-600 text-xs">
                    Take short breaks to maintain high performance throughout the day.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Achievement Badges Section */}
          <div className="mt-6 bg-gradient-to-br from-amber-50 to-orange-100 p-6 rounded-xl border border-amber-200 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-28 h-28 bg-amber-200 rounded-full -mr-14 -mt-14 opacity-40"></div>
            <div className="relative z-10">
              <h3 className="text-lg font-semibold text-amber-800 mb-4 flex items-center">
                <span className="w-2 h-2 bg-amber-500 rounded-full mr-2"></span>
                Your Achievements
              </h3>
              <div className="flex flex-wrap gap-3">
                {completedTasks >= 1 && (
                  <div className="flex items-center bg-white bg-opacity-70 px-3 py-2 rounded-full border border-amber-200">
                    <span className="text-amber-600 mr-2">🏆</span>
                    <span className="text-sm font-medium text-amber-800">First Task Completed</span>
                  </div>
                )}
                {completedTasks >= 5 && (
                  <div className="flex items-center bg-white bg-opacity-70 px-3 py-2 rounded-full border border-amber-200">
                    <span className="text-amber-600 mr-2">🌟</span>
                    <span className="text-sm font-medium text-amber-800">5 Tasks Champion</span>
                  </div>
                )}
                {completedTasks >= 10 && (
                  <div className="flex items-center bg-white bg-opacity-70 px-3 py-2 rounded-full border border-amber-200">
                    <span className="text-amber-600 mr-2">🚀</span>
                    <span className="text-sm font-medium text-amber-800">Productivity Master</span>
                  </div>
                )}
                {progressPercentage >= 50 && (
                  <div className="flex items-center bg-white bg-opacity-70 px-3 py-2 rounded-full border border-amber-200">
                    <span className="text-amber-600 mr-2">💪</span>
                    <span className="text-sm font-medium text-amber-800">Half Way Hero</span>
                  </div>
                )}
                {overdueTasks === 0 && totalTasks > 0 && (
                  <div className="flex items-center bg-white bg-opacity-70 px-3 py-2 rounded-full border border-amber-200">
                    <span className="text-amber-600 mr-2">⏰</span>
                    <span className="text-sm font-medium text-amber-800">On Time Expert</span>
                  </div>
                )}
                {completedTasks === 0 && totalTasks === 0 && (
                  <div className="flex items-center bg-white bg-opacity-70 px-3 py-2 rounded-full border border-amber-200">
                    <span className="text-amber-600 mr-2">✨</span>
                    <span className="text-sm font-medium text-amber-800">Fresh Start</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default MyDashboard
