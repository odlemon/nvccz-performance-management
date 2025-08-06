import React, { useEffect, useState, useMemo } from "react";
import { FaList } from "react-icons/fa";
import { MdGridView } from "react-icons/md";
import { useParams, useSearchParams } from "react-router-dom";
import { Button, Loading, Table, Tabs, Title } from "../components";
import { AddMyTask, BoardView } from "../components/tasks";
import { useGetAllTaskQuery, useCreateTaskMutation } from "../redux/slices/api/taskApiSlice";
import { useSelector } from "react-redux";
import { usePermissions } from "../utils/PermissionsContext";
import { useGetAllDepartmentsQuery } from "../redux/slices/api/departmentApiSlice";
import { useGetAllKPIQuery } from "../redux/slices/api/kpiApiSlice";
import { useGetBranchesQuery } from "../redux/slices/api/branchApiSlice";

const TABS = [
  { title: "Board View", icon: <MdGridView /> },
  { title: "List View", icon: <FaList /> },
];

const MyTasks = () => {
  const params = useParams();
  const { user } = useSelector((state) => state.auth);
  const [searchParams] = useSearchParams();
  const [searchTerm] = useState(searchParams.get("search") || "");
  const searchParam = searchParams.get("search");
  const { permissions } = usePermissions();
  const [selectedBranch, setSelectedBranch] = useState(user?.branch || "");
  const [filteredKPIs, setFilteredKPIs] = useState([]);


  const [selected, setSelected] = useState(0);
  const [open, setOpen] = useState(false);

  const status = params?.status || "";

  const { data, isLoading, refetch } = useGetAllTaskQuery({
    strQuery: status,
    isTrashed: "",
    search: searchTerm,
  });

  const { data: kpis = [] } = useGetAllKPIQuery();

  useEffect(() => {
    if (user?.branch) {
      setSelectedBranch(user.branch);
      //console.log("Selected Branch:", selectedBranch);
    }
  }, [user?.branch]);

  useEffect(() => {
    if (selectedBranch) {
     // console.log("all kpis", kpis)
      const filtered = kpis.filter(kpi => kpi.branch && kpi.branch === selectedBranch);
      console.log("Filtered KPIs:", filtered);
      setFilteredKPIs(filtered);
    } else {
      setFilteredKPIs([]);
    }
  }, [selectedBranch, kpis]);

  const [createTask] = useCreateTaskMutation();

  const handleCreateTask = async (taskData) => {
    try {
      await createTask(taskData).unwrap();
      refetch();
    } catch (error) {
      console.error("Failed to create task", error);
    }
  };

  const filteredTasks = useMemo(() => {
    if (!data?.tasks) return [];
  
    let tasks = data.tasks;
  
    // If there's a search parameter, filter tasks by search term
    if (searchParam) {
      tasks = tasks.filter((task) => {
        const searchLower = searchParam.toLowerCase();
        return (
          task.title?.toLowerCase().includes(searchLower) ||
          task.description?.toLowerCase().includes(searchLower) ||
          task.department?.toLowerCase().includes(searchLower) ||
          task.status?.toLowerCase().includes(searchLower)
        );
      });
    }
  
    // Filter by team membership unless user has permission to view all tasks
    if (!permissions?.includes("can view all tasks")) {
      return tasks.filter(task => 
        task?.team?.some(teamMember => teamMember._id === user?._id)
      );
    }
  
    return tasks;
  }, [data?.tasks, searchParam, user?._id, permissions]);

  useEffect(() => {
    refetch();
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  }, [status, searchParam]);


const handleTabChange = (index) => {
    setSelected(index);
  };
  return isLoading ? (
    <div className="py-10">
      <Loading />
    </div>
  ) : (
    <div className="w-full">
      <div className="flex items-center justify-between mb-4">
        <Title title={status ? `${status} Objectives` : "My Objectives"} />

        <div className="flex items-center gap-4">
         
        </div>
      </div>

      <div>
        <Tabs tabs={TABS} selected={selected} setSelected={handleTabChange}>
          {selected === 0 ? (
            <BoardView tasks={filteredTasks} myKPIs={filteredKPIs} branch={selectedBranch} status={status} />
          ) : (
            <Table tasks={filteredTasks} status={status} />
          )}
        </Tabs>
      </div>

      <AddMyTask
  open={open}
  setOpen={setOpen}
  onCreateTask={handleCreateTask}
  branch={selectedBranch}
  KPIs={filteredKPIs}
/>
    </div>
  );
};

export default MyTasks;
