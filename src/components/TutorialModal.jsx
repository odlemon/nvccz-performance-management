"use client"

import { useEffect, useState, useRef } from "react"
import { X, ChevronDown, ChevronUp, Play, Search, Clock, ThumbsUp, Calendar, Filter } from "lucide-react"
import { createPortal } from "react-dom"

// Note: In a production environment, this API key should be stored in environment variables
// and accessed via process.env.YOUTUBE_API_KEY
const API_KEY = "AIzaSyBA0n_h5wDfjyXSkW52x8AkACpQvA0fJ08"

const TutorialModal = ({ open, setOpen }) => {
  const [mounted, setMounted] = useState(false)
  const modalRef = useRef(null)
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    setMounted(true)
    return () => setMounted(false)
  }, [])

  useEffect(() => {
    if (open) {
      // Prevent scrolling on the body when modal is open
      document.body.style.overflow = "hidden"

      // Add a style tag to ensure modal is on top
      const styleTag = document.createElement("style")
      styleTag.id = "tutorial-modal-styles"
      styleTag.innerHTML = `
        .tutorial-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 99999;
          background-color: rgba(0, 0, 0, 0.75);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0;
          overflow: hidden;
          backdrop-filter: blur(5px);
        }
        
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes slideUp {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        
        .tutorial-modal-content {
          animation: slideUp 0.3s ease-out forwards;
        }
        
        .tutorial-modal-overlay {
          animation: fadeIn 0.2s ease-out forwards;
        }
        
        /* Custom scrollbar */
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(0, 0, 0, 0.05);
          border-radius: 3px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(0, 0, 0, 0.2);
          border-radius: 3px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(0, 0, 0, 0.3);
        }
        
        /* Dark mode scrollbar */
        .dark .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
        }
        
        .dark .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.2);
        }
        
        .dark .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.3);
        }
        
        /* Video hover effect */
        .video-item-hover {
          transition: transform 0.2s ease;
        }
        
        .video-item-hover:hover {
          transform: translateY(-2px);
        }
        
        /* Pulse animation for playing indicator */
        @keyframes pulse {
          0% { opacity: 0.6; }
          50% { opacity: 1; }
          100% { opacity: 0.6; }
        }
        
        .pulse-animation {
          animation: pulse 2s infinite ease-in-out;
        }
      `
      document.head.appendChild(styleTag)
    } else {
      // Restore scrolling when modal is closed
      document.body.style.overflow = ""

      // Remove the style tag
      const styleTag = document.getElementById("tutorial-modal-styles")
      if (styleTag) {
        styleTag.remove()
      }
    }

    return () => {
      // Cleanup
      document.body.style.overflow = ""
      const styleTag = document.getElementById("tutorial-modal-styles")
      if (styleTag) {
        styleTag.remove()
      }
    }
  }, [open])

  const extractVideoId = (url) => {
    const regex =
      /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^&\n]{11})/
    const match = url.match(regex)
    return match ? match[1] : null
  }

  const videoUrls = [
    "https://www.youtube.com/watch?v=Wjdvm0cD18g&list=PLk0-UvcyNRJ95_VR7N1qiEdJ4VTma0AxH&index=1&pp=iAQB",
    "https://www.youtube.com/watch?v=V50z9EUBk70&list=PLk0-UvcyNRJ95_VR7N1qiEdJ4VTma0AxH&index=2&pp=iAQB",
    "https://www.youtube.com/watch?v=isQ-qctRoOk&list=PLk0-UvcyNRJ95_VR7N1qiEdJ4VTma0AxH&index=3&pp=iAQB",
    "https://www.youtube.com/watch?v=Im49jaJ6yvU&list=PLk0-UvcyNRJ95_VR7N1qiEdJ4VTma0AxH&index=4&pp=iAQB",
    "https://www.youtube.com/watch?v=p30WeXnqBVs&list=PLk0-UvcyNRJ95_VR7N1qiEdJ4VTma0AxH&index=5&pp=iAQB",
    "https://www.youtube.com/watch?v=lXEe0eI5A9I&list=PLk0-UvcyNRJ95_VR7N1qiEdJ4VTma0AxH&index=6&pp=iAQB",
    "https://www.youtube.com/watch?v=-BgSjdzFpCo&list=PLk0-UvcyNRJ95_VR7N1qiEdJ4VTma0AxH&index=7&pp=iAQB",
    "https://www.youtube.com/watch?v=F_nnocfHny0&list=PLk0-UvcyNRJ95_VR7N1qiEdJ4VTma0AxH&index=8&pp=iAQB",
    "https://www.youtube.com/watch?v=9A6bnp8Unpk&list=PLk0-UvcyNRJ95_VR7N1qiEdJ4VTma0AxH&index=9&pp=iAQB",
    "https://www.youtube.com/watch?v=OBTW0elCvnQ&list=PLk0-UvcyNRJ95_VR7N1qiEdJ4VTma0AxH&index=10&pp=iAQB",
    "https://www.youtube.com/watch?v=ZFpe244L0xo&list=PLk0-UvcyNRJ95_VR7N1qiEdJ4VTma0AxH&index=11&pp=iAQB",
    "https://www.youtube.com/watch?v=_FpVn5blhyQ&list=PLk0-UvcyNRJ95_VR7N1qiEdJ4VTma0AxH&index=12&pp=iAQB",
    "https://www.youtube.com/watch?v=e1fdh782JdY&list=PLk0-UvcyNRJ95_VR7N1qiEdJ4VTma0AxH&index=13&pp=iAQB",
    "https://www.youtube.com/watch?v=tY61nflLbBk&list=PLk0-UvcyNRJ95_VR7N1qiEdJ4VTma0AxH&index=14&pp=iAQB",
    "https://www.youtube.com/watch?v=uuK8UTCf3uM&list=PLk0-UvcyNRJ95_VR7N1qiEdJ4VTma0AxH&index=15&pp=iAQB",
    "https://www.youtube.com/watch?v=vD8Hz8-R_yA&list=PLk0-UvcyNRJ95_VR7N1qiEdJ4VTma0AxH&index=16&pp=iAQB",
  ]

  const videoIds = videoUrls.map(extractVideoId).filter((id) => id !== null)
  const [videos, setVideos] = useState([])
  const [filteredVideos, setFilteredVideos] = useState([])
  const [selectedVideo, setSelectedVideo] = useState(null)
  const [showFullDescription, setShowFullDescription] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isMobile, setIsMobile] = useState(false)
  const [activeTab, setActiveTab] = useState("all")

  // Format date helper
  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })
  }

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768)
    }

    handleResize()
    window.addEventListener("resize", handleResize)

    return () => {
      window.removeEventListener("resize", handleResize)
    }
  }, [])

  // Filter videos based on search query
  useEffect(() => {
    if (videos.length > 0) {
      if (searchQuery.trim() === "") {
        setFilteredVideos(videos)
      } else {
        const query = searchQuery.toLowerCase()
        const filtered = videos.filter(
          (video) =>
            video.snippet.title.toLowerCase().includes(query) ||
            video.snippet.description.toLowerCase().includes(query),
        )
        setFilteredVideos(filtered)
      }
    }
  }, [searchQuery, videos])

  useEffect(() => {
    const fetchVideos = async () => {
      setLoading(true)
      try {
        const videoDetailsPromises = videoIds.map((id) =>
          fetch(`https://www.googleapis.com/youtube/v3/videos?id=${id}&key=${API_KEY}&part=snippet,statistics`)
            .then((response) => {
              if (!response.ok) {
                throw new Error("Failed to fetch video data")
              }
              return response.json()
            })
            .then((data) => data.items[0]),
        )

        const videoDetails = await Promise.all(videoDetailsPromises)
        setVideos(videoDetails)
        setFilteredVideos(videoDetails)
        setSelectedVideo(videoDetails[0])
      } catch (err) {
        console.error("Error fetching videos:", err)
        setError("Failed to load videos. Please try again later.")
      } finally {
        setLoading(false)
      }
    }

    if (open) {
      fetchVideos()
    }
  }, [open])

  const handleClose = () => {
    setOpen(false)
  }

  const handleVideoSelect = (video) => {
    setSelectedVideo(video)
    setShowFullDescription(false)

    // On mobile, scroll to the top when selecting a video
    if (isMobile) {
      const modalContent = document.querySelector(".tutorial-modal-content")
      if (modalContent) {
        modalContent.scrollTo({ top: 0, behavior: "smooth" })
      }
    }
  }

  const truncateDescription = (description, maxLength) => {
    if (!description) return ""
    if (description.length > maxLength) {
      return `${description.substring(0, maxLength)}...`
    }
    return description
  }

  // Handle keyboard events
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && open) {
        handleClose()
      }
    }

    if (open) {
      window.addEventListener("keydown", handleKeyDown)
    }

    return () => {
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [open])

  // Focus trap
  useEffect(() => {
    if (!open || !modalRef.current) return

    const focusableElements = modalRef.current.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    )

    const firstElement = focusableElements[0]
    const lastElement = focusableElements[focusableElements.length - 1]

    const handleTabKey = (e) => {
      if (e.key === "Tab") {
        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            lastElement.focus()
            e.preventDefault()
          }
        } else {
          if (document.activeElement === lastElement) {
            firstElement.focus()
            e.preventDefault()
          }
        }
      }
    }

    document.addEventListener("keydown", handleTabKey)
    firstElement.focus()

    return () => {
      document.removeEventListener("keydown", handleTabKey)
    }
  }, [open, filteredVideos, selectedVideo])

  if (!open || !mounted) return null

  // Create the modal content
  const modalContent = (
    <div
      className="tutorial-modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose()
      }}
    >
      <div
        ref={modalRef}
        className="tutorial-modal-content bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-6xl max-h-[95vh] overflow-hidden flex flex-col"
        style={{ position: "relative", zIndex: 100000 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b dark:border-gray-800 bg-white dark:bg-gray-900 sticky top-0 z-10">
          <div className="flex items-center">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mr-3">
              <Play className="h-4 w-4 text-white fill-white" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Video Tutorials</h2>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative hidden md:block">
              <input
                type="text"
                placeholder="Search tutorials..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="py-2 pl-9 pr-4 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-56"
              />
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            </div>
            <button
              onClick={handleClose}
              className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors"
              aria-label="Close"
            >
              <X className="h-5 w-5 text-gray-500 dark:text-gray-400" />
            </button>
          </div>
        </div>

        {/* Mobile layout - always video on top, list on bottom */}
        {isMobile && (
          <div className="flex flex-col flex-1 overflow-hidden">
            {loading ? (
              <div className="flex flex-col items-center justify-center p-8 flex-1">
                <div className="w-12 h-12 border-4 border-t-blue-500 border-gray-200 rounded-full animate-spin"></div>
                <p className="mt-4 text-gray-600 dark:text-gray-400">Loading tutorials...</p>
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center p-8 flex-1">
                <div className="p-3 rounded-full bg-red-100 text-red-500 mb-4">
                  <X className="h-8 w-8" />
                </div>
                <p className="text-center text-gray-600 dark:text-gray-400">{error}</p>
                <button
                  onClick={() => setOpen(false)}
                  className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
                >
                  Close
                </button>
              </div>
            ) : (
              <>
                {/* Video player section */}
                {selectedVideo && (
                  <div className="p-4 bg-gray-50 dark:bg-gray-900">
                    <div
                      className="relative w-full h-0 bg-black rounded-lg overflow-hidden shadow-lg"
                      style={{ paddingBottom: "56.25%" }}
                    >
                      <iframe
                        title={selectedVideo.snippet.title}
                        src={`https://www.youtube.com/embed/${selectedVideo.id}`}
                        className="absolute top-0 left-0 w-full h-full"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      ></iframe>
                    </div>
                    <div className="mt-3">
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white">{selectedVideo.snippet.title}</h3>
                      <div className="flex items-center mt-1 text-sm text-gray-500 dark:text-gray-400">
                        <Calendar className="h-3.5 w-3.5 mr-1" />
                        <span>{formatDate(selectedVideo.snippet.publishedAt)}</span>
                        {selectedVideo.statistics && (
                          <>
                            <span className="mx-2">•</span>
                            <ThumbsUp className="h-3.5 w-3.5 mr-1" />
                            <span>{Number.parseInt(selectedVideo.statistics.likeCount).toLocaleString()}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Mobile search */}
                <div className="px-4 pt-2 pb-1 sticky top-16 bg-white dark:bg-gray-900 z-10 border-b dark:border-gray-800">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search tutorials..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="py-2 pl-9 pr-4 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
                    />
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                  </div>
                </div>

                {/* Video list */}
                <div className="flex-1 overflow-y-auto custom-scrollbar">
                  <div className="p-4 grid grid-cols-1 gap-3">
                    {filteredVideos.length === 0 ? (
                      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                        No videos match your search
                      </div>
                    ) : (
                      filteredVideos.map((video) => (
                        <div
                          key={video.id}
                          className={`flex rounded-lg cursor-pointer transition-all duration-200 video-item-hover ${
                            selectedVideo && selectedVideo.id === video.id
                              ? "bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800"
                              : "hover:bg-gray-50 dark:hover:bg-gray-800/50 border border-transparent"
                          }`}
                          onClick={() => handleVideoSelect(video)}
                        >
                          <div className="relative w-28 h-20 flex-shrink-0 rounded-l-lg overflow-hidden bg-gray-200 dark:bg-gray-700">
                            <img
                              src={video.snippet.thumbnails.medium?.url || video.snippet.thumbnails.default?.url}
                              alt={video.snippet.title}
                              className="w-full h-full object-cover"
                              loading="lazy"
                            />
                            {selectedVideo && selectedVideo.id === video.id && (
                              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                                <div className="w-8 h-8 rounded-full bg-white/90 flex items-center justify-center pulse-animation">
                                  <Play className="h-4 w-4 text-blue-600 fill-blue-600 ml-0.5" />
                                </div>
                              </div>
                            )}
                          </div>
                          <div className="p-2 flex-1 min-w-0">
                            <p
                              className={`font-medium text-sm ${
                                selectedVideo && selectedVideo.id === video.id
                                  ? "text-blue-700 dark:text-blue-400"
                                  : "text-gray-900 dark:text-white"
                              } line-clamp-2`}
                            >
                              {video.snippet.title}
                            </p>
                            <div className="flex items-center mt-1 text-xs text-gray-500 dark:text-gray-400">
                              <Clock className="h-3 w-3 mr-1" />
                              <span>{formatDate(video.snippet.publishedAt)}</span>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* Desktop layout */}
        {!isMobile && (
          <div className="flex flex-row flex-1 overflow-hidden">
            {loading ? (
              <div className="flex flex-col items-center justify-center p-8 flex-1">
                <div className="w-12 h-12 border-4 border-t-blue-500 border-gray-200 rounded-full animate-spin"></div>
                <p className="mt-4 text-gray-600 dark:text-gray-400">Loading tutorials...</p>
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center p-8 flex-1">
                <div className="p-3 rounded-full bg-red-100 text-red-500 mb-4">
                  <X className="h-8 w-8" />
                </div>
                <p className="text-center text-gray-600 dark:text-gray-400">{error}</p>
                <button
                  onClick={() => setOpen(false)}
                  className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
                >
                  Close
                </button>
              </div>
            ) : (
              <>
                {/* Main content - Video player and description */}
                <div className="flex-1 p-6 overflow-y-auto custom-scrollbar">
                  {selectedVideo && (
                    <>
                      <div
                        className="relative w-full h-0 bg-black rounded-lg overflow-hidden shadow-xl"
                        style={{ paddingBottom: "56.25%" }}
                      >
                        <iframe
                          title={selectedVideo.snippet.title}
                          src={`https://www.youtube.com/embed/${selectedVideo.id}`}
                          className="absolute top-0 left-0 w-full h-full"
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        ></iframe>
                      </div>
                      <div className="mt-6">
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                          {selectedVideo.snippet.title}
                        </h3>
                        <div className="flex items-center mt-2 text-sm text-gray-600 dark:text-gray-400">
                          <Calendar className="h-4 w-4 mr-1.5" />
                          <span>{formatDate(selectedVideo.snippet.publishedAt)}</span>
                          {selectedVideo.statistics && (
                            <>
                              <span className="mx-2">•</span>
                              <ThumbsUp className="h-4 w-4 mr-1.5" />
                              <span>{Number.parseInt(selectedVideo.statistics.likeCount).toLocaleString()} likes</span>
                            </>
                          )}
                        </div>
                        <div className="mt-4 text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800/50 p-5 rounded-lg">
                          <p className="whitespace-pre-line">
                            {showFullDescription
                              ? selectedVideo.snippet.description
                              : truncateDescription(selectedVideo.snippet.description, 250)}
                          </p>
                          {selectedVideo.snippet.description && selectedVideo.snippet.description.length > 250 && (
                            <button
                              className="flex items-center mt-3 text-blue-500 hover:text-blue-700 transition-colors"
                              onClick={() => setShowFullDescription(!showFullDescription)}
                            >
                              {showFullDescription ? (
                                <>
                                  <ChevronUp className="h-4 w-4 mr-1" />
                                  Show less
                                </>
                              ) : (
                                <>
                                  <ChevronDown className="h-4 w-4 mr-1" />
                                  Read more
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Sidebar - Video list */}
                <div className="w-96 border-l dark:border-gray-800 overflow-hidden flex flex-col bg-gray-50 dark:bg-gray-900/50">
                  <div className="p-3 bg-white dark:bg-gray-800 border-b dark:border-gray-700 flex items-center justify-between">
                    <h4 className="font-medium text-gray-900 dark:text-white">More Tutorials</h4>
                    <div className="flex items-center text-sm">
                      <Filter className="h-3.5 w-3.5 mr-1 text-gray-500" />
                      <span className="text-gray-500">{filteredVideos.length} videos</span>
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto custom-scrollbar">
                    <div className="p-3 grid grid-cols-1 gap-3">
                      {filteredVideos.length === 0 ? (
                        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                          No videos match your search
                        </div>
                      ) : (
                        filteredVideos.map((video) => (
                          <div
                            key={video.id}
                            className={`flex rounded-lg cursor-pointer transition-all duration-200 video-item-hover ${
                              selectedVideo && selectedVideo.id === video.id
                                ? "bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800"
                                : "hover:bg-white dark:hover:bg-gray-800 border border-transparent"
                            }`}
                            onClick={() => handleVideoSelect(video)}
                          >
                            <div className="relative w-32 h-20 flex-shrink-0 rounded-l-lg overflow-hidden bg-gray-200 dark:bg-gray-700">
                              <img
                                src={video.snippet.thumbnails.medium?.url || video.snippet.thumbnails.default?.url}
                                alt={video.snippet.title}
                                className="w-full h-full object-cover"
                                loading="lazy"
                              />
                              {selectedVideo && selectedVideo.id === video.id && (
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                                  <div className="w-8 h-8 rounded-full bg-white/90 flex items-center justify-center pulse-animation">
                                    <Play className="h-4 w-4 text-blue-600 fill-blue-600 ml-0.5" />
                                  </div>
                                </div>
                              )}
                            </div>
                            <div className="p-2 flex-1 min-w-0">
                              <p
                                className={`font-medium text-sm ${
                                  selectedVideo && selectedVideo.id === video.id
                                    ? "text-blue-700 dark:text-blue-400"
                                    : "text-gray-900 dark:text-white"
                                } line-clamp-2`}
                              >
                                {video.snippet.title}
                              </p>
                              <div className="flex items-center mt-1 text-xs text-gray-500 dark:text-gray-400">
                                <Clock className="h-3 w-3 mr-1" />
                                <span>{formatDate(video.snippet.publishedAt)}</span>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )

  // Use React Portal to render the modal outside the normal DOM hierarchy
  return createPortal(modalContent, document.body)
}

export default TutorialModal
