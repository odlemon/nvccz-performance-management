"use client"
import { useState, useEffect } from "react"
import { useSelector } from "react-redux"
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom"
import { Toaster } from "sonner"
import { Navbar, Sidebar, MobileSidebar } from "./components"
import { Dashboard, Login, TaskDetail, Tasks, MyTasks, Trash, Users, Organization, Overview, MyDashboard } from "./pages"

function Layout() {
  const { user } = useSelector((state) => state.auth)
  const location = useLocation()

  return user ? (
    <div className="w-full h-screen flex flex-col md:flex-row">
      <div className="w-1/5 h-screen bg-white dark:bg-[#1f1f1f] sticky top-0 hidden md:block">
        <Sidebar />
      </div>

      <MobileSidebar />

      <div className="flex-1 overflow-y-auto">
        <Navbar />

        <div className="p-4 2xl:px-10">
          <Outlet />
        </div>
      </div>
    </div>
  ) : (
    <Navigate to="/log-in" state={{ from: location }} replace />
  )
}

const App = () => {
  const theme = "light"
  const [isFooterVisible, setIsFooterVisible] = useState(true)
  const [lastScrollY, setLastScrollY] = useState(0)

  useEffect(() => {
    const handleScroll = () => {
      // Only apply scroll behavior on mobile
      if (window.innerWidth >= 768) {
        setIsFooterVisible(true)
        return
      }

      const currentScrollY = window.scrollY

      // Scrolling down
      if (currentScrollY > lastScrollY) {
        setIsFooterVisible(false)
      }
      // Scrolling up or at the top/bottom of the page
      else {
        setIsFooterVisible(true)
      }

      setLastScrollY(currentScrollY)
    }

    window.addEventListener("scroll", handleScroll, { passive: true })

    return () => {
      window.removeEventListener("scroll", handleScroll)
    }
  }, [lastScrollY])

  return (
    <main className={theme}>
      <div className="w-full min-h-screen bg-[#f3f4f6] dark:bg-[#0d0d0df4] flex flex-col">
        <div className="flex-1">
          <Routes>
            <Route element={<Layout />}>
              <Route index psth="/" element={<Navigate to="/dashboard" />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/my-dashboard" element={<MyDashboard />} />
              <Route path="/overview" element={<Overview />} />
              <Route path="/tasks" element={<Tasks />} />
              <Route path="/objectives" element={<MyTasks />} />
              <Route path="/completed/:status?" element={<Tasks />} />
              <Route path="/in-progress/:status?" element={<Tasks />} />
              <Route path="/todo/:status?" element={<Tasks />} />
              <Route path="/overdue/:status?" element={<Tasks />} />
              <Route path="/trashed" element={<Trash />} />
              <Route path="/task/:id" element={<TaskDetail />} />
              <Route path="/team" element={<Users />} />
              <Route path="/organization" element={<Organization />} />
            </Route>

            <Route path="/log-in" element={<Login />} />
          </Routes>
        </div>

        {/* Hide-on-scroll Footer */}
        <footer
          className={`w-full py-5 bg-white dark:bg-[#1f1f1f] border-t border-gray-200 dark:border-gray-800 transition-all duration-300 ease-in-out fixed bottom-0 left-0 right-0 md:relative z-10 ${
            isFooterVisible ? "translate-y-0" : "translate-y-full md:translate-y-0"
          }`}
        >
          <div className="container mx-auto px-4">
            <div className="flex flex-col sm:flex-row justify-center items-center gap-2">
              <p className="text-sm sm:text-base font-medium text-gray-700 dark:text-gray-300">©2025 Developed by </p>
              <a
                href="https://niakazi.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm sm:text-base font-bold text-gray-900 dark:text-gray-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-300 tracking-wide"
              >
                NIAKAZI TECHNOLOGY SOLUTIONS
              </a>
            </div>
          </div>
        </footer>

        <div className="h-16 md:h-0 block md:hidden"></div>
      </div>

      <Toaster richColors position="top-center" />
    </main>
  )
}

export default App
