"use client"

import { useState, useRef, useEffect } from "react"
import { useGetSingleBranchQuery } from "../redux/slices/api/branchApiSlice"
import { toast } from "sonner"
import { useGetRolesQuery, useDeleteRoleMutation } from "../redux/slices/api/roleApiSlice"
import { useGetDepartmentsQuery, useDeleteDepartmentMutation } from "../redux/slices/api/departmentApiSlice"
import { useGetKPIQuery, useDeleteKPIMutation } from "../redux/slices/api/kpiApiSlice"
import AddDepartmentModal from "./AddDepartment"
import AddRoleModal from "./AddRoleModal"
import AddKPIModal from "./AddKPIModal"
import EditKPIModal from "./EditKPIModal"
import DuplicateRoleModal from "./DuplicateRoleModal"
import EditRoleModal from "./EditRoleModal"
import EditDepartmentModal from "./EditDepartmentModal"
import DuplicateKPIModal from "./DuplicateKPIModal"
import { usePermissions } from "../utils/PermissionsContext"
import { AlertCircle, ArrowLeft, Loader2, Search, X } from "lucide-react"
import TabSwitcher from "./tab-switcher"
import DepartmentsTab from "./departments-tab"
import RolesTab from "./roles-tab"
import KPIsTab from "./kpis-tab"
import DeleteConfirmationDialog from "./delete-confirmation-dialog"

const BranchDetail = ({ branchId, onClose }) => {
  const { data, isLoading, error } = useGetSingleBranchQuery(branchId)
  const {
    data: departments = [],
    isLoading: isLoadingDepartments,
    refetch: refetchDepartments,
  } = useGetDepartmentsQuery(branchId)
  const { data: roles = [], isLoading: isLoadingRoles, refetch: refetchRoles } = useGetRolesQuery(branchId)
  const { data: kpis = [], isLoading: isLoadingKPIs, refetch: refetchKPIs } = useGetKPIQuery(branchId)
  const [openAddDepartmentModal, setOpenAddDepartmentModal] = useState(false)
  const [openAddRoleModal, setOpenAddRoleModal] = useState(false)
  const [openEditKPIModal, setOpenEditKPIModal] = useState(false)
  const [openEditDepartmentModal, setOpenEditDepartmentModal] = useState(false)
  const [openEditRoleModal, setOpenEditRoleModal] = useState(false)
  const [openDuplicateRoleModal, setOpenDuplicateRoleModal] = useState(false)
  const [openDuplicateKPIModal, setOpenDuplicateKPIModal] = useState(false)
  const [openAddKPIModal, setOpenAddKPIModal] = useState(false)
  const [selectedKPI, setSelectedKPI] = useState(null)
  const [selectedDepartment, setSelectedDepartment] = useState(null)
  const [selectedRole, setSelectedRole] = useState(null)
  const [deleteRole] = useDeleteRoleMutation()
  const [deleteDepartment] = useDeleteDepartmentMutation()
  const [deleteKPI] = useDeleteKPIMutation()
  const { permissions } = usePermissions()
  const [activeTab, setActiveTab] = useState("departments")
  const [itemToDelete, setItemToDelete] = useState(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deleteType, setDeleteType] = useState("")
  const [activeTooltip, setActiveTooltip] = useState(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [tabAnimation, setTabAnimation] = useState(false)

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [totalPages, setTotalPages] = useState(1)

  // Handle tab change with animation
  const handleTabChange = (tab) => {
    if (tab === activeTab) return
    setTabAnimation(true)
    setTimeout(() => {
      setActiveTab(tab)
      setCurrentPage(1) // Reset to first page when changing tabs
      setTimeout(() => {
        setTabAnimation(false)
      }, 50)
    }, 150)
  }

  const deleteClick = async (id, type) => {
    setItemToDelete(id)
    setDeleteType(type)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = async () => {
    try {
      let res
      if (deleteType === "role") {
        res = await deleteRole(itemToDelete)
        refetchRoles()
      } else if (deleteType === "department") {
        res = await deleteDepartment(itemToDelete)
        refetchDepartments()
      } else if (deleteType === "kpi") {
        res = await deleteKPI(itemToDelete)
        refetchKPIs()
      }

      toast.success(
        res?.data?.message || `${deleteType.charAt(0).toUpperCase() + deleteType.slice(1)} deleted successfully`,
      )
    } catch (error) {
      console.log("Error during deletion:", error)
      toast.error(error?.data?.message || error.error || "Failed to delete item")
    } finally {
      setDeleteDialogOpen(false)
    }
  }

  const handleAddDepartment = () => {
    setOpenAddDepartmentModal(true)
  }

  const handleAddRole = () => {
    setOpenAddRoleModal(true)
  }

  const handleAddKPI = () => {
    setOpenAddKPIModal(true)
  }

  const handleEditKPI = (kpi) => {
    setSelectedKPI(kpi)
    setOpenEditKPIModal(true)
  }

  const handleEditRole = (role) => {
    setSelectedRole(role)
    setOpenEditRoleModal(true)
  }

  const handleDuplicateRole = (role) => {
    setSelectedRole(role)
    setOpenDuplicateRoleModal(true)
  }

  const handleDuplicateKPI = (kpi) => {
    setSelectedKPI(kpi)
    setOpenDuplicateKPIModal(true)
  }

  const handleEditDepartment = (department) => {
    setSelectedDepartment(department)
    setOpenEditDepartmentModal(true)
  }

  // Custom tooltip handler
  const showTooltip = (id) => {
    setActiveTooltip(id)
  }

  const hideTooltip = () => {
    setActiveTooltip(null)
  }

  // Filter data based on search term
  const filteredDepartments = departments.filter(
    (dept) =>
      dept.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (dept.description && dept.description.toLowerCase().includes(searchTerm.toLowerCase())),
  )

  const filteredRoles = roles.filter(
    (role) =>
      role.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (role.description && role.description.toLowerCase().includes(searchTerm.toLowerCase())),
  )

  const filteredKPIs = kpis.filter(
    (kpi) =>
      kpi.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (kpi.type && kpi.type.toLowerCase().includes(searchTerm.toLowerCase())),
  )

  // Pagination logic
  useEffect(() => {
    let totalItems = 0
    if (activeTab === "departments") totalItems = filteredDepartments.length
    else if (activeTab === "roles") totalItems = filteredRoles.length
    else if (activeTab === "kpis") totalItems = filteredKPIs.length

    setTotalPages(Math.max(1, Math.ceil(totalItems / itemsPerPage)))

    // Ensure current page is valid
    if (currentPage > Math.max(1, Math.ceil(totalItems / itemsPerPage))) {
      setCurrentPage(1)
    }
  }, [filteredDepartments, filteredRoles, filteredKPIs, itemsPerPage, activeTab])

  // Get paginated data
  const getPaginatedData = () => {
    const startIndex = (currentPage - 1) * itemsPerPage
    const endIndex = startIndex + itemsPerPage

    if (activeTab === "departments") {
      return filteredDepartments.slice(startIndex, endIndex)
    } else if (activeTab === "roles") {
      return filteredRoles.slice(startIndex, endIndex)
    } else if (activeTab === "kpis") {
      return filteredKPIs.slice(startIndex, endIndex)
    }
    return []
  }

  // Close modal when clicking outside
  const modalRef = useRef(null)
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (deleteDialogOpen && modalRef.current && !modalRef.current.contains(event.target)) {
        setDeleteDialogOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [deleteDialogOpen])

  if (isLoading || isLoadingDepartments || isLoadingRoles || isLoadingKPIs) {
    return (
      <div className="fixed inset-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm flex flex-col items-center justify-center z-50">
        <div className="relative flex items-center justify-center">
          <div className="absolute animate-ping h-16 w-16 rounded-full bg-green-400/20"></div>
          <Loader2 className="h-12 w-12 animate-spin text-green-600 dark:text-green-400" />
        </div>
        <p className="text-lg text-gray-600 dark:text-gray-300 mt-6 font-medium">Loading branch details...</p>
      </div>
    )
  }

  if (error) {
    console.error("Error fetching branch details:", error)
    return (
      <div className="fixed inset-0 bg-white dark:bg-gray-900 flex flex-col items-center justify-center p-4 z-50">
        <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-8 border border-red-100 dark:border-red-900/30">
          <div className="flex flex-col items-center text-center">
            <div className="h-20 w-20 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mb-6">
              <AlertCircle className="h-10 w-10 text-red-600 dark:text-red-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Error Loading Branch Details</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              There was a problem loading the branch information. Please try again later.
            </p>
            <button
              className="px-5 py-2.5 bg-gray-900 hover:bg-gray-800 dark:bg-gray-700 dark:hover:bg-gray-600 text-white rounded-lg transition-colors shadow-sm font-medium"
              onClick={onClose}
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="fixed inset-0 bg-white dark:bg-gray-900 flex flex-col items-center justify-center p-4 z-50">
        <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-8 border border-amber-100 dark:border-amber-900/30">
          <div className="flex flex-col items-center text-center">
            <div className="h-20 w-20 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center mb-6">
              <AlertCircle className="h-10 w-10 text-amber-600 dark:text-amber-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No Data Available</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">We couldn't find any information for this branch.</p>
            <button
              className="px-5 py-2.5 bg-gray-900 hover:bg-gray-800 dark:bg-gray-700 dark:hover:bg-gray-600 text-white rounded-lg transition-colors shadow-sm font-medium"
              onClick={onClose}
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    )
  }

  const branch = data
  const paginatedData = getPaginatedData()
  const totalItems =
    activeTab === "departments"
      ? filteredDepartments.length
      : activeTab === "roles"
        ? filteredRoles.length
        : filteredKPIs.length

  return (
    <div className="w-full flex flex-col bg-gray-50 dark:bg-gray-900 rounded-xl shadow-xl overflow-hidden border border-gray-200 dark:border-gray-800">
      {/* Header */}
      <div className="bg-green-50 dark:bg-green-900/20 px-6 py-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="flex items-center justify-center h-8 w-8 rounded-full bg-white/90 dark:bg-gray-800/90 text-gray-600 dark:text-gray-300 hover:text-green-600 dark:hover:text-green-400 hover:bg-white dark:hover:bg-gray-800 transition-all shadow-sm"
              aria-label="Go back"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                {branch.name || "Branch Details"}
                <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-200 border border-green-200 dark:border-green-800/50">
                  {filteredDepartments.length + filteredRoles.length + filteredKPIs.length} items
                </span>
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">{branch.description || "Branch information"}</p>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative flex-grow max-w-md ml-auto">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-gray-400" />
              </div>
              <input
                type="text"
                className="block w-full pl-10 pr-10 py-2 text-sm border rounded-full bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-green-500 dark:focus:ring-green-400 border-gray-200 dark:border-gray-700"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setSearchTerm("")}
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tab Switcher */}
      <TabSwitcher
        activeTab={activeTab}
        handleTabChange={handleTabChange}
        filteredDepartments={filteredDepartments}
        filteredRoles={filteredRoles}
        filteredKPIs={filteredKPIs}
      />

      {/* Tab Content */}
      <div className="p-6 relative">
        {activeTab === "departments" && (
          <DepartmentsTab
            activeTab={activeTab}
            paginatedData={paginatedData}
            permissions={permissions}
            handleAddDepartment={handleAddDepartment}
            handleEditDepartment={handleEditDepartment}
            deleteClick={deleteClick}
            showTooltip={showTooltip}
            hideTooltip={hideTooltip}
            activeTooltip={activeTooltip}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            totalPages={totalPages}
            itemsPerPage={itemsPerPage}
            setItemsPerPage={setItemsPerPage}
            totalItems={totalItems}
            filteredDepartments={filteredDepartments}
          />
        )}

        {activeTab === "roles" && (
          <RolesTab
            activeTab={activeTab}
            paginatedData={paginatedData}
            permissions={permissions}
            handleAddRole={handleAddRole}
            handleEditRole={handleEditRole}
            handleDuplicateRole={handleDuplicateRole}
            deleteClick={deleteClick}
            showTooltip={showTooltip}
            hideTooltip={hideTooltip}
            activeTooltip={activeTooltip}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            totalPages={totalPages}
            itemsPerPage={itemsPerPage}
            setItemsPerPage={setItemsPerPage}
            totalItems={totalItems}
            filteredRoles={filteredRoles}
          />
        )}

        {activeTab === "kpis" && (
          <KPIsTab
            activeTab={activeTab}
            paginatedData={paginatedData}
            permissions={permissions}
            handleAddKPI={handleAddKPI}
            handleEditKPI={handleEditKPI}
            handleDuplicateKPI={handleDuplicateKPI}
            deleteClick={deleteClick}
            showTooltip={showTooltip}
            hideTooltip={hideTooltip}
            activeTooltip={activeTooltip}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            totalPages={totalPages}
            itemsPerPage={itemsPerPage}
            setItemsPerPage={setItemsPerPage}
            totalItems={totalItems}
            filteredKPIs={filteredKPIs}
          />
        )}
      </div>

      {/* Modals */}
      <AddDepartmentModal
        open={openAddDepartmentModal}
        setOpen={setOpenAddDepartmentModal}
        branchId={branchId}
        refetch={refetchDepartments}
      />
      <AddRoleModal open={openAddRoleModal} setOpen={setOpenAddRoleModal} branchId={branchId} refetch={refetchRoles} />
      <AddKPIModal open={openAddKPIModal} setOpen={setOpenAddKPIModal} branchId={branchId} refetch={refetchKPIs} />
      <EditKPIModal open={openEditKPIModal} setOpen={setOpenEditKPIModal} kpi={selectedKPI} refetch={refetchKPIs} />
      <EditDepartmentModal
        open={openEditDepartmentModal}
        setOpen={setOpenEditDepartmentModal}
        name={selectedDepartment?.name}
        description={selectedDepartment?.description}
        id={selectedDepartment?._id}
        refetch={refetchDepartments}
      />
      <EditRoleModal
        open={openEditRoleModal}
        setOpen={setOpenEditRoleModal}
        role={{
          name: selectedRole?.name,
          description: selectedRole?.description,
          permissions: selectedRole?.permissions,
          id: selectedRole?._id,
        }}
        refetch={refetchRoles}
      />
      <DuplicateRoleModal
        open={openDuplicateRoleModal}
        setOpen={setOpenDuplicateRoleModal}
        role={{
          permissions: selectedRole?.permissions,
          id: selectedRole?._id,
        }}
        refetch={refetchRoles}
      />
      <DuplicateKPIModal
        open={openDuplicateKPIModal}
        setOpen={setOpenDuplicateKPIModal}
        kpi={{
          weightValue: selectedKPI?.weightValue,
          id: selectedKPI?._id,
          type: selectedKPI?.type,
        }}
        refetch={refetchKPIs}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog
        deleteDialogOpen={deleteDialogOpen}
        setDeleteDialogOpen={setDeleteDialogOpen}
        deleteType={deleteType}
        confirmDelete={confirmDelete}
        modalRef={modalRef}
      />
    </div>
  )
}

export default BranchDetail
