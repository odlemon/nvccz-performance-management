import React, { useEffect, useState, useMemo } from "react";
import { FaList } from "react-icons/fa";
import { IoMdAdd } from "react-icons/io";
import { MdGridView } from "react-icons/md";
import { useParams, useSearchParams } from "react-router-dom";
import { Button, Loading, Table, Tabs, Title } from "../components";
import { AddTask, BoardView } from "../components/tasks";
import { useGetAllTaskQuery, useCreateTaskMutation } from "../redux/slices/api/taskApiSlice";
import { useSelector } from "react-redux";
import { usePermissions } from "../utils/PermissionsContext";
import { useGetBranchesQuery } from "../redux/slices/api/branchApiSlice";
import { useGetAllDepartmentsQuery } from "../redux/slices/api/departmentApiSlice";
import { useGetAllKPIQuery } from "../redux/slices/api/kpiApiSlice";

const TABS = [
  { title: "Board View", icon: <MdGridView /> },
  { title: "List View", icon: <FaList /> },
];

const Tasks = () => {
  const params = useParams();
  const { user } = useSelector((state) => state.auth);
  const [searchParams] = useSearchParams();
  const [searchTerm] = useState(searchParams.get("search") || "");
  const searchParam = searchParams.get("search");
  const { permissions } = usePermissions();
  const [selectedBranch, setSelectedBranch] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedDepartmentName, setSelectedDepartmentName] = useState("");
  const [filteredKPIs, setFilteredKPIs] = useState([]);

  const [selected, setSelected] = useState(0);
  const [open, setOpen] = useState(false);

  const status = params?.status || "";

  const { data, isLoading, refetch } = useGetAllTaskQuery({
    strQuery: status,
    isTrashed: "",
    search: searchTerm,
  });

  const { data: branches } = useGetBranchesQuery();
  const { data: departments } = useGetAllDepartmentsQuery();
  const { data: kpis = [] } = useGetAllKPIQuery();

  const [createTask] = useCreateTaskMutation();

  const handleCreateTask = async (taskData) => {
    try {
      await createTask(taskData).unwrap();
      refetch();
    } catch (error) {
      console.error("Failed to create task", error);
    }
  };

  useEffect(() => {
    refetch();
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  }, [status, searchTerm]);

  const handleTabChange = (index) => {
    setSelected(index);
  };

  const handleBranchChange = (event) => {
    const selectedValue = event.target.value;
    setSelectedBranch(selectedValue);
    console.log("Selected Branch:", selectedValue);
    setSelectedDepartment("");
    setSelectedDepartmentName("");
  };

  useEffect(() => {
    if (selectedBranch) {
      const filtered = kpis.filter(kpi => kpi.branch && kpi.branch === selectedBranch);
      console.log("Filtered KPIs:", filtered);
      setFilteredKPIs(filtered); // Update state with filtered KPIs
    } else {
      setFilteredKPIs([]); // Reset if no branch is selected
    }
  }, [selectedBranch, kpis]);

  const handleDepartmentChange = (event) => {
    const selectedValue = event.target.value;
    setSelectedDepartment(selectedValue);
    const selectedDept = departments?.find(dept => dept._id === selectedValue);
    console.log("dep", selectedDept.name)
    setSelectedDepartmentName(selectedDept ? selectedDept.name : "");
  };

  const filteredDepartments = useMemo(() => {
    return departments?.filter(
      (department) => department?.branch && department.branch._id === selectedBranch
    ) || [];
  }, [departments, selectedBranch]);
  const filteredTasks = useMemo(() => {
    if (!data?.tasks) return [];
  
    // Check if user has permission to view all tasks
    const canViewAllTasks = permissions?.includes("can view all tasks");
  
    // If there's a search parameter, filter tasks by search term regardless of department
    if (searchParam) {
      const searchedTasks = data.tasks.filter((task) => {
        const searchLower = searchParam.toLowerCase();
        return (
          task.title?.toLowerCase().includes(searchLower) ||
          task.description?.toLowerCase().includes(searchLower) ||
          task.department?.toLowerCase().includes(searchLower) ||
          task.status?.toLowerCase().includes(searchLower)
        );
      });
  
      // If user doesn't have permission to view all tasks, filter by team membership
      if (!canViewAllTasks) {
        return searchedTasks.filter(task => 
          task?.team?.some(teamMember => teamMember._id === user?._id)
        );
      }
  
      return searchedTasks;
    }
  
    // If no search parameter, filter by selected department
    if (!selectedDepartmentName) return [];
  
    if (canViewAllTasks) {
      return data.tasks.filter((task) => task.department === selectedDepartmentName);
    }
  
    return data.tasks.filter((task) => 
      task.department === selectedDepartmentName && 
      task?.team?.some(teamMember => teamMember._id === user?._id)
    );
  }, [data?.tasks, searchParam, selectedDepartmentName, user?._id, permissions]);

  useEffect(() => {
    refetch();
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  }, [status, searchParam]);

  return isLoading ? (
    <div className="py-10">
      <Loading />
    </div>
  ) : (
    <div className="w-full">
      <div className="flex items-center justify-between mb-4">
        <Title title={status ? `${status} Objectives` : "Objectives"} />

        <div className="flex items-center gap-4">
          <select
            className="border border-gray-300 rounded-md py-2 px-4"
            value={selectedBranch}
            onChange={handleBranchChange}
          >
            <option value="">Select Branch</option>
            {branches?.map((branch) => (
              <option key={branch._id} value={branch._id}>
                {branch.name}
              </option>
            ))}
          </select>

          <select
            className="border border-gray-300 rounded-md py-2 px-4"
            value={selectedDepartment}
            onChange={handleDepartmentChange}
            disabled={!selectedBranch}
          >
            <option value="">Select Department</option>
            {filteredDepartments.map((department) => (
              <option key={department._id} value={department._id}>
                {department.name}
              </option>
            ))}
          </select>

          {permissions.includes("can create tasks") && (
            <Button
              label="Create Objective"
              icon={<IoMdAdd className="text-lg" />}
              className="flex flex-row-reverse gap-1 items-center bg-blue-600 text-white rounded-md py-2 2xl:py-2.5"
              onClick={() => setOpen(true)}
            />
          )}
        </div>
      </div>

      <div>
        <Tabs tabs={TABS} selected={selected} setSelected={handleTabChange}>
          {selected === 0 ? (
            <BoardView tasks={filteredTasks} selectedDepartment={selectedDepartmentName} status={status} branch={selectedBranch} />
          ) : (
            <Table tasks={filteredTasks} status={status}/>
          )}
        </Tabs>
      </div>

      <AddTask open={open} setOpen={setOpen} onCreateTask={handleCreateTask} branch={selectedBranch} department={selectedDepartment} KPIs={filteredKPIs} />
    </div>
  );
};

export default Tasks;