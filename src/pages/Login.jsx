"use client"

import { useForm } from "react-hook-form"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { useLoginMutation } from "../redux/slices/api/authApiSlice"
import { setCredentials } from "../redux/slices/authSlice"
import { useEffect, useState } from "react"
import logo from "../assets/logo-bg.png"
import { usePermissions } from "../utils/PermissionsContext"

const Login = () => {
  const { user } = useSelector((state) => state.auth)
  const { permissions } = usePermissions()
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm()

  const navigate = useNavigate()
  const dispatch = useDispatch()
  const [login, { isLoading }] = useLoginMutation()

  const handleLogin = async (data) => {
    try {
      const res = await login(data).unwrap()
      dispatch(setCredentials(res))

      const userPermissions = res.permissions || []
      const canViewDashboard = userPermissions.some(
        (permission) => permission.name === "can view dashboard" || permission.name === "view dashboard",
      )

      // Redirect based on permissions
      if (canViewDashboard) {
        navigate("/dashboard")
      } else {
        navigate("/my-dashboard")
      }
    } catch (err) {
      toast.error(err?.data?.message || err.error)
    }
  }

  useEffect(() => {
    if (user) {
      // Check if user has "view dashboard" permission
      const userPermissions = user.permissions || []
      const canViewDashboard = userPermissions.some(
        (permission) => permission.name === "can view dashboard" || permission.name === "view dashboard",
      )

      // Redirect based on permissions
      if (canViewDashboard) {
        navigate("/dashboard")
      } else {
        navigate("/my-dashboard")
      }
    }
  }, [user, navigate])

  return (
    <div className="w-full min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-slate-900 relative overflow-hidden">
      {/* Subtle background pattern */}
      <div className="absolute inset-0 opacity-5">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(circle at 25px 25px, rgba(34, 197, 94, 0.2) 2px, transparent 0)`,
            backgroundSize: "50px 50px",
          }}
        ></div>
      </div>

      {/* Main Content Container - Using flex layout to prevent overlap */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex flex-col items-center justify-center gap-12 lg:gap-20 xl:gap-24 relative z-10 flex-1">
        <div className="w-full flex flex-col lg:flex-row items-center justify-center gap-12 lg:gap-20 xl:gap-24">
          {/* Left side - Branding */}
          <div className="w-full lg:w-1/2 flex flex-col items-center space-y-8 sm:space-y-12">
            {/* Logo Section */}
            <div className="flex flex-col items-center space-y-6 sm:space-y-8">
              <div className="relative group">
                <div className="absolute -inset-4 bg-green-400/20 rounded-full blur-2xl group-hover:bg-green-400/30 transition-all duration-500"></div>
                <img
                  src={logo || "/placeholder.svg"}
                  alt="iHR Sync Logo"
                  className="relative w-auto h-32 sm:h-40 lg:h-48 xl:h-56 object-contain transition-all duration-500 hover:scale-105 drop-shadow-xl"
                />
              </div>

              <div className="text-center space-y-4 sm:space-y-6">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-black text-green-500 dark:text-green-400 drop-shadow-sm">
                  iHR Active
                </h1>
                <p className="text-base sm:text-lg lg:text-xl text-gray-600 dark:text-gray-300 max-w-lg leading-relaxed px-4">
                  The complete Human Resources platform for managing objectives and tracking performance.
                </p>
              </div>
            </div>

            {/* Tagline */}
            <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-full py-3 sm:py-4 px-6 sm:px-8 shadow-lg border border-green-200/50 dark:border-green-800/30 hover:shadow-xl transition-all duration-300">
              <span className="text-sm sm:text-base font-medium text-green-500 dark:text-green-400">
                🚀 Streamline your HR processes effortlessly!
              </span>
            </div>
          </div>

          {/* Right side - Login Form */}
          <div className="w-full lg:w-1/2 max-w-md mx-auto">
            <div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden border border-gray-200/50 dark:border-slate-700/50 hover:shadow-3xl transition-all duration-300">
              <div className="px-6 sm:px-8 py-8 sm:py-10">
                <div className="mb-6 sm:mb-8 text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-green-100/80 dark:bg-green-900/30 mb-4 sm:mb-6 shadow-lg">
                    <svg
                      className="w-8 h-8 text-green-500 dark:text-green-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-white mb-2">Welcome back!</h2>
                  <p className="text-gray-600 dark:text-gray-400">Sign in to access your HR dashboard</p>
                </div>

                <form onSubmit={handleSubmit(handleLogin)} className="space-y-5 sm:space-y-6">
                  <div className="space-y-4 sm:space-y-5">
                    <div>
                      <label
                        htmlFor="email"
                        className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                      >
                        Email Address
                      </label>
                      <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <svg
                            className="h-5 w-5 text-gray-400 group-focus-within:text-green-500 transition-colors duration-200"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M16 12a4 4 0 10-8 0 4 4 0 018 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207"
                            />
                          </svg>
                        </div>
                        <input
                          id="email"
                          type="email"
                          placeholder="you@company.com"
                          className={`block w-full pl-10 pr-3 py-3 sm:py-3.5 border-2 ${
                            errors.email
                              ? "border-red-300 dark:border-red-500 focus:border-red-500"
                              : "border-gray-200 dark:border-gray-600 focus:border-green-400"
                          } rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-green-400/50 dark:bg-slate-700/50 dark:text-white transition-all duration-200 backdrop-blur-sm`}
                          {...register("email", {
                            required: "Email Address is required!",
                          })}
                        />
                      </div>
                      {errors.email && (
                        <p className="mt-2 text-sm text-red-600 dark:text-red-400 flex items-center">
                          <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                            <path
                              fillRule="evenodd"
                              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                              clipRule="evenodd"
                            />
                          </svg>
                          {errors.email.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="password"
                        className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                      >
                        Password
                      </label>
                      <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <svg
                            className="h-5 w-5 text-gray-400 group-focus-within:text-green-500 transition-colors duration-200"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                            />
                          </svg>
                        </div>
                        <input
                          id="password"
                          type={showPassword ? "text" : "password"}
                          placeholder="••••••••••"
                          className={`block w-full pl-10 pr-10 py-3 sm:py-3.5 border-2 ${
                            errors.password
                              ? "border-red-300 dark:border-red-500 focus:border-red-500"
                              : "border-gray-200 dark:border-gray-600 focus:border-green-400"
                          } rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-green-400/50 dark:bg-slate-700/50 dark:text-white transition-all duration-200 backdrop-blur-sm`}
                          {...register("password", {
                            required: "Password is required!",
                          })}
                        />
                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="text-gray-400 hover:text-green-500 dark:hover:text-green-400 focus:outline-none transition-colors duration-200"
                          >
                            {showPassword ? (
                              <svg
                                className="h-5 w-5"
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="2"
                                  d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                                />
                              </svg>
                            ) : (
                              <svg
                                className="h-5 w-5"
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="2"
                                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                />
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="2"
                                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                />
                              </svg>
                            )}
                          </button>
                        </div>
                      </div>
                      {errors.password && (
                        <p className="mt-2 text-sm text-red-600 dark:text-red-400 flex items-center">
                          <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                            <path
                              fillRule="evenodd"
                              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                              clipRule="evenodd"
                            />
                          </svg>
                          {errors.password.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="pt-2 sm:pt-4">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full flex justify-center items-center py-3 sm:py-4 px-4 border border-transparent rounded-xl shadow-lg text-base font-semibold text-white bg-green-500 hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-400 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98]"
                    >
                      {isLoading ? (
                        <>
                          <svg
                            className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            ></circle>
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            ></path>
                          </svg>
                          Signing you in...
                        </>
                      ) : (
                        "Sign in to iHR Sync"
                      )}
                    </button>
                  </div>
                </form>
              </div>

              <div className="px-6 sm:px-8 py-4 sm:py-5 bg-gray-50/80 dark:bg-slate-700/30 border-t dark:border-slate-700/50 backdrop-blur-sm">
                <p className="text-xs text-center text-gray-600 dark:text-gray-400">
                  Secure login powered by enterprise-grade encryption
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Features - Now in normal flow instead of absolute positioning */}
      <div className="w-full max-w-4xl px-4 mb-4 sm:mb-8">
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl shadow-xl border border-gray-200/50 dark:border-slate-700/50 p-4 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-8">
            <div className="group flex flex-col sm:flex-row items-center text-center sm:text-left space-y-2 sm:space-y-0 sm:space-x-4 p-3 sm:p-4 rounded-xl hover:bg-green-50/50 dark:hover:bg-green-900/20 transition-all duration-300">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-green-100/80 dark:bg-green-900/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg">
                <svg
                  className="w-6 h-6 sm:w-7 sm:h-7 text-green-500 dark:text-green-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-gray-800 dark:text-white text-sm sm:text-base">Goal Tracking</h3>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 hidden sm:block">
                  Monitor progress efficiently
                </p>
              </div>
            </div>

            <div className="group flex flex-col sm:flex-row items-center text-center sm:text-left space-y-2 sm:space-y-0 sm:space-x-4 p-3 sm:p-4 rounded-xl hover:bg-green-50/50 dark:hover:bg-green-900/20 transition-all duration-300">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-green-100/80 dark:bg-green-900/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg">
                <svg
                  className="w-6 h-6 sm:w-7 sm:h-7 text-green-500 dark:text-green-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-gray-800 dark:text-white text-sm sm:text-base">Team Management</h3>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 hidden sm:block">
                  Collaborate seamlessly
                </p>
              </div>
            </div>

            <div className="group flex flex-col sm:flex-row items-center text-center sm:text-left space-y-2 sm:space-y-0 sm:space-x-4 p-3 sm:p-4 rounded-xl hover:bg-green-50/50 dark:hover:bg-green-900/20 transition-all duration-300">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-green-100/80 dark:bg-green-900/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg">
                <svg
                  className="w-6 h-6 sm:w-7 sm:h-7 text-green-500 dark:text-green-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-gray-800 dark:text-white text-sm sm:text-base">Analytics</h3>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 hidden sm:block">
                  Data-driven insights
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
