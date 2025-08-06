  "use client"
  import { getDownloadURL, getStorage, ref, uploadBytesResumable } from "firebase/storage"
  import { useState, useEffect, useRef } from "react"
  import { useForm } from "react-hook-form"
  import { toast } from "sonner"
  import { useCreateTaskMutation, useUpdateTaskMutation } from "../../redux/slices/api/taskApiSlice"
  import { useGetAllDepartmentsQuery } from "../../redux/slices/api/departmentApiSlice"
  import { dateFormatter } from "../../utils"
  import { app } from "../../utils/firebase"
  import emailjs from "@emailjs/browser"
  import { File } from "lucide-react"

  // Import UI components
  import ModalHeader from "./ModalHeader"
  import DetailsSection from "./DetailsSection"
  import StatusSection from "./StatusSection"
  import TeamSection from "./TeamSection"
  import AssetsSection from "./AssetsSection"
  import KpiSection from "./KpiSection"
  import ModalFooter from "./ModalFooter"

  const LISTS = ["TODO", "IN PROGRESS", "COMPLETED"]
  const PRIORITY = ["HIGH", "MEDIUM", "LOW"]
  const PERCENTAGE_OPERATORS = ["<", ">", "="]

  const uploadedFileURLs = []

  const uploadFile = async (file, onProgress) => {
    const storage = getStorage(app)
    const name = new Date().getTime() + file.name
    const storageRef = ref(storage, name)
    const uploadTask = uploadBytesResumable(storageRef, file)

    return new Promise((resolve, reject) => {
      uploadTask.on(
        "state_changed",
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100
          onProgress && onProgress(progress)
        },
        (error) => {
          reject(error)
        },
        () => {
          getDownloadURL(uploadTask.snapshot.ref)
            .then((downloadURL) => {
              uploadedFileURLs.push(downloadURL)
              resolve(downloadURL)
            })
            .catch((error) => {
              reject(error)
            })
        },
      )
    })
  }

  const sendTaskEmail = async (emailAddress, taskDetails) => {
    const templateParams = {
      to_email: emailAddress,
      user_email: emailAddress,
      message: `You have been assigned to a new task:\n\nTask Title: ${taskDetails.title}\nDeadline: ${taskDetails.date}\nPriority: ${taskDetails.priority}\nStage: ${taskDetails.stage}`,
    }

    try {
      await emailjs.send(
        "service_5e7jgxs", // Replace with your service ID
        "template_gma1fk9", // Replace with your template ID
        templateParams,
        "lqj3GFBaYHFg6PrWj", // Replace with your user ID
      )
      console.log("Email sent successfully to:", emailAddress)
    } catch (error) {
      console.error("Error sending email to:", emailAddress, error)
    }
  }

  const AddTask = ({ open, setOpen, task, branch, department, KPIs = [], myKPIs }) => {
    const { data: departments } = useGetAllDepartmentsQuery()
    const defaultValues = {
      title: task?.title || "",
      date: dateFormatter(task?.date || new Date()),
      team: task?.team || [],
      stage: task?.stage?.toUpperCase() || LISTS[0],
      priority: task?.priority?.toUpperCase() || PRIORITY[2],
      assets: task?.assets || [],
      monetaryValue: task?.monetaryValue || 0,
      percentValue: task?.percentValue || 0,
      branch: task?.branch || "",
      kpi: task?.kpi || "",
      description: task?.description || "",
    }

    const {
      register,
      handleSubmit,
      watch,
      formState: { errors },
      setValue,
    } = useForm({ defaultValues })

    const [stage, setStage] = useState(defaultValues.stage)
    const [team, setTeam] = useState(defaultValues.team)
    const [selectedUsers, setSelectedUsers] = useState([])
    const [priority, setPriority] = useState(defaultValues.priority)
    const [assets, setAssets] = useState([])
    const [existingAssets, setExistingAssets] = useState(task?.assets || [])
    const [fileUploadProgress, setFileUploadProgress] = useState({})
    const [isDragging, setIsDragging] = useState(false)
    const fileInputRef = useRef(null)
    const modalBodyRef = useRef(null)

    // Initialize with the task's ruleset if available, or first operator as default
    const [percentageOperator, setPercentageOperator] = useState(task?.ruleset || PERCENTAGE_OPERATORS[0])

    // Initialize KPI state - empty for new tasks, populated for editing
    const [kpi, setKPI] = useState({
      id: "",
      name: "",
      type: "",
      branch: "",
    })

    const [existingKPIs, setExistingKPIs] = useState({
      id: task?.kpi?.id || "",
      name: task?.kpi?.name || "",
      type: task?.kpi?.type || "",
      branch: task?.branch || "",
    })

    // Watch the percentValue field to update validations
    const percentValue = watch("percentValue")

    const [originalTeam, setOriginalTeam] = useState(task?.team || [])

    // Initialize task data when task prop changes
    useEffect(() => {
      if (task) {
        console.log("Task loaded:", task)

        // Set existing KPI information
        setExistingKPIs({
          id: task.kpi?.id || "",
          name: task.kpi?.name || "",
          type: task.kpi?.type || "",
          branch: task.branch || "",
        })

        // Explicitly set percentage operator from task ruleset
        if (task.ruleset) {
          console.log("Setting ruleset from task:", task.ruleset)
          setPercentageOperator(task.ruleset)
        } else if (task.kpi?.type === "Percentage") {
          // If no ruleset but the KPI is percentage type, set a default
          console.log("Setting default ruleset for percentage KPI")
          setPercentageOperator(PERCENTAGE_OPERATORS[0])
        }

        setOriginalTeam(task.team || [])
      }
    }, [task])

    // Reset operator if the current selection is invalid for the current percentage value
    useEffect(() => {
      if (percentValue === 100 && percentageOperator === ">") {
        setPercentageOperator("=")
      }
    }, [percentValue, percentageOperator])

    const [uploading, setUploading] = useState(false)

    const [createTask, { isLoading }] = useCreateTaskMutation()
    const [updateTask, { isLoading: isUpdating }] = useUpdateTaskMutation()

    // Determine KPI type based on whether we're editing (existingKPIs) or creating new (kpi)
    const isEditMode = !!task
    const selectedKPI = isEditMode ? KPIs.find((k) => k._id === existingKPIs.id) : KPIs.find((k) => k._id === kpi.id)

    const kpiType = isEditMode ? existingKPIs.type : selectedKPI?.type

    const isImageUrl = (url) => {
      return /\.(jpg|jpeg|png|gif|webp)$/i.test(url)
    }

    const isImageFile = (file) => {
      return file.type.startsWith("image/")
    }

    const getFileNameFromUrl = (url) => {
      try {
        const decodedUrl = decodeURIComponent(url)
        return decodedUrl.substring(decodedUrl.lastIndexOf("/") + 1).split("?")[0]
      } catch {
        return "File"
      }
    }

    const getFileIcon = (file, isExisting) => {
      if (isExisting) {
        if (isImageUrl(file)) return null // Will show image preview
        if (file.includes(".pdf")) return <File className="text-red-500" />
        if (file.includes(".doc") || file.includes(".docx")) return <File className="text-blue-500" />
        if (file.includes(".xls") || file.includes(".xlsx")) return <File className="text-green-500" />
        return <File className="text-gray-500" />
      } else {
        if (isImageFile(file)) return null // Will show image preview
        if (file.type === "application/pdf") return <File className="text-red-500" />
        if (file.type.includes("word")) return <File className="text-blue-500" />
        if (file.type.includes("excel") || file.type.includes("spreadsheet")) return <File className="text-green-500" />
        return <File className="text-gray-500" />
      }
    }

    const handleOnSubmit = async (data) => {
      // Validate percentage value is within range
      if (kpiType === "Percentage") {
        const percentVal = Number.parseFloat(data.percentValue)
        if (percentVal > 100) {
          toast.error("Percentage value cannot exceed 100.")
          return
        }

        // Validate operator is appropriate for the percentage value
        if (percentVal === 100 && percentageOperator === ">") {
          toast.error("Cannot use '>' operator with 100% value.")
          return
        }

        // Validate percentage operator is selected
        if (!percentageOperator) {
          toast.error("Please select a comparison operator for the percentage value.")
          return
        }
      }

      setUploading(true)

      try {
        // Upload all files in parallel with progress tracking
        if (assets.length > 0) {
          await Promise.all(
            assets.map(async (file) => {
              return uploadFile(file, (progress) => {
                setFileUploadProgress((prev) => ({
                  ...prev,
                  [file.name]: progress,
                }))
              })
            }),
          )
        }

        const selectedDepartment = departments.find((d) => d._id === department)
        const departmentName = selectedDepartment ? selectedDepartment.name : ""

        // Create ruleset (just the operator) only if KPI type is Percentage
        const ruleset = kpiType === "Percentage" ? percentageOperator : ""

        // Determine which KPI object to use based on edit mode
        const kpiData = isEditMode
          ? existingKPIs.id
            ? {
                id: existingKPIs.id,
                name: existingKPIs.name,
                type: existingKPIs.type,
              }
            : null
          : kpi.id
            ? {
                id: kpi.id,
                name: kpi.name,
                type: kpi.type,
              }
            : null

        const newData = {
          ...data,
          assets: [...existingAssets, ...uploadedFileURLs],
          team,
          stage,
          priority,
          department: departmentName,
          branch: isEditMode ? existingKPIs.branch : kpi.branch,
          ruleset, // Just the operator string
          kpi: kpiData,
        }

        const res = task?._id
          ? await updateTask({ ...newData, _id: task._id }).unwrap()
          : await createTask(newData).unwrap()

        toast.success(res.message)

        // Handle email notifications
        if (task?._id) {
          const newMembers = team.filter((memberId) => !originalTeam.includes(memberId))
          if (newMembers.length > 0) {
            console.log("New members added:", newMembers)

            const newMemberEmails = selectedUsers
              .filter((user) => newMembers.includes(user._id))
              .map((user) => user.email)

            // Send emails to new members only
            await Promise.all(
              newMemberEmails.map(async (email) => {
                if (!email) {
                  console.error("New member email is missing:", email)
                  return
                }
                await sendTaskEmail(email, newData)
              }),
            )
          }
        } else {
          // Send emails to all team members when creating a new task
          await Promise.all(
            selectedUsers.map(async (member) => {
              if (!member.email) {
                console.error("Team member email is missing:", member)
                return
              }
              await sendTaskEmail(member.email, newData)
            }),
          )
        }

        // Close modal and refresh page
        setTimeout(() => {
          setOpen(false)
          window.location.reload()
        }, 60)
      } catch (err) {
        console.log(err)
        toast.error(err?.data?.message || err.error)
      } finally {
        setUploading(false)
      }
    }

    const handleSelect = (e) => {
      const files = Array.from(e.target.files)
      setAssets((prevAssets) => [...prevAssets, ...files])
    }

    const handleDrop = (e) => {
      e.preventDefault()
      setIsDragging(false)

      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        const files = Array.from(e.dataTransfer.files)
        setAssets((prevAssets) => [...prevAssets, ...files])
      }
    }

    const handleDragOver = (e) => {
      e.preventDefault()
      setIsDragging(true)
    }

    const handleDragLeave = () => {
      setIsDragging(false)
    }

    const removeNewAsset = (index) => {
      setAssets((prevAssets) => prevAssets.filter((_, i) => i !== index))
    }

    const removeExistingAsset = (index) => {
      setExistingAssets((prevAssets) => prevAssets.filter((_, i) => i !== index))
    }

    const handleClose = () => {
      setOpen(false)
    }

    const handleKPISelect = (selected) => {
      const selectedKPI = KPIs.find((k) => k.name === selected)
      const branch = selectedKPI ? selectedKPI.branch : ""

      if (isEditMode) {
        // Update existingKPIs when editing
        setExistingKPIs(
          selectedKPI
            ? {
                id: selectedKPI._id,
                name: selectedKPI.name,
                type: selectedKPI.type,
                branch: branch,
              }
            : {
                id: "",
                name: "",
                type: "",
                branch: "",
              },
        )
      } else {
        // Update kpi for new task creation
        setKPI(
          selectedKPI
            ? {
                id: selectedKPI._id,
                name: selectedKPI.name,
                type: selectedKPI.type,
                branch: branch,
              }
            : {
                id: "",
                name: "",
                type: "",
                branch: "",
              },
        )
      }

      setValue("branch", branch)

      // Reset percentage operator to default if switching to a percentage KPI
      if (selectedKPI?.type === "Percentage" && !percentageOperator) {
        setPercentageOperator(PERCENTAGE_OPERATORS[0])
      }

      // Reset values when KPI changes
      if (selectedKPI?.type === "Metric") {
        setValue("monetaryValue", 0)
      } else if (selectedKPI?.type === "Percentage") {
        setValue("percentValue", 0)
      }
    }

    // Handle percentage value change
    const handlePercentValueChange = (e) => {
      const value = Number.parseFloat(e.target.value)

      // Ensure value is not above 100
      if (value > 100) {
        setValue("percentValue", 100)
      }
    }

    // Scroll to top when modal opens
    useEffect(() => {
      if (open && modalBodyRef.current) {
        modalBodyRef.current.scrollTop = 0
      }
    }, [open])

    // Handle ESC key to close
    useEffect(() => {
      const handleEscKey = (event) => {
        if (event.key === "Escape") {
          handleClose()
        }
      }

      if (open) {
        document.addEventListener("keydown", handleEscKey)
      }

      return () => {
        document.removeEventListener("keydown", handleEscKey)
      }
    }, [open])

    if (!open) return null

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
        <div className="flex flex-col w-full max-w-[70%] md:max-w-[65%] lg:max-w-[60%] h-[90vh] bg-white rounded-xl shadow-2xl overflow-hidden">
          {/* Modal Header */}
          <ModalHeader title={task ? "Update Objective" : "Create New Objective"} onClose={handleClose} />

          {/* Modal Body - Scrollable */}
          <div
            ref={modalBodyRef}
            className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-8"
            style={{ scrollbarWidth: "thin" }}
          >
            <form id="objective-form" onSubmit={handleSubmit(handleOnSubmit)}>
              <DetailsSection register={register} errors={errors} />

              <StatusSection
                stage={stage}
                setStage={setStage}
                priority={priority}
                setPriority={setPriority}
                LISTS={LISTS}
                PRIORITY={PRIORITY}
              />

              <TeamSection
                team={team}
                setTeam={setTeam}
                selectedUsers={selectedUsers}
                setSelectedUsers={setSelectedUsers}
                branch={branch}
              />

              <AssetsSection
                assets={assets}
                existingAssets={existingAssets}
                isDragging={isDragging}
                fileInputRef={fileInputRef}
                handleSelect={handleSelect}
                handleDrop={handleDrop}
                handleDragOver={handleDragOver}
                handleDragLeave={handleDragLeave}
                removeNewAsset={removeNewAsset}
                removeExistingAsset={removeExistingAsset}
                fileUploadProgress={fileUploadProgress}
                uploading={uploading}
                isImageUrl={isImageUrl}
                isImageFile={isImageFile}
                getFileNameFromUrl={getFileNameFromUrl}
                getFileIcon={getFileIcon}
              />

              <KpiSection
                register={register}
                errors={errors}
                KPIs={KPIs}
                isEditMode={isEditMode}
                existingKPIs={existingKPIs}
                kpi={kpi}
                handleKPISelect={handleKPISelect}
                kpiType={kpiType}
                percentValue={percentValue}
                percentageOperator={percentageOperator}
                setPercentageOperator={setPercentageOperator}
                handlePercentValueChange={handlePercentValueChange}
                PERCENTAGE_OPERATORS={PERCENTAGE_OPERATORS}
              />
            </form>
          </div>

          {/* Modal Footer */}
          <ModalFooter
            onClose={handleClose}
            isLoading={isLoading || isUpdating || uploading}
            isEditMode={isEditMode}
            uploading={uploading}
          />
        </div>
      </div>
    )
  }

  export default AddTask
