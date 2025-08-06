import { Dialog } from "@headlessui/react";
import {
  getDownloadURL,
  getStorage,
  ref,
  uploadBytesResumable,
} from "firebase/storage";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { BiImages, BiX, BiFile } from "react-icons/bi";
import { toast } from "sonner";
import {
  useCreateTaskMutation,
  useUpdateTaskMutation,
} from "../../redux/slices/api/taskApiSlice";
import { useGetAllDepartmentsQuery } from "../../redux/slices/api/departmentApiSlice";
import { dateFormatter } from "../../utils";
import { app } from "../../utils/firebase";
import Button from "../Button";
import Loading from "../Loading";
import ModalWrapper from "../ModalWrapper";
import SelectList from "../SelectList";
import Textbox from "../Textbox";
import UserList from "./UsersSelect";
import { useGetAllKPIQuery } from "../../redux/slices/api/kpiApiSlice";

const LISTS = ["TODO", "IN PROGRESS", "COMPLETED"];
const PRIORITY = ["HIGH", "MEDIUM", "LOW"];

const uploadedFileURLs = [];

const uploadFile = async (file) => {
  const storage = getStorage(app);
  const name = new Date().getTime() + file.name;
  const storageRef = ref(storage, name);
  const uploadTask = uploadBytesResumable(storageRef, file);

  return new Promise((resolve, reject) => {
    uploadTask.on(
      "state_changed",
      (snapshot) => {
        console.log("Uploading");
      },
      (error) => {
        reject(error);
      },
      () => {
        getDownloadURL(uploadTask.snapshot.ref)
          .then((downloadURL) => {
            uploadedFileURLs.push(downloadURL);
            resolve();
          })
          .catch((error) => {
            reject(error);
          });
      }
    );
  });
};

const AddMyTask = ({ open, setOpen, task, branch, department, KPIs = [] }) => {

  const { data: departments } = useGetAllDepartmentsQuery();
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
  };

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    setValue
  } = useForm({ defaultValues });

  const [stage, setStage] = useState(defaultValues.stage);
  const [team, setTeam] = useState(defaultValues.team);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [priority, setPriority] = useState(defaultValues.priority);
  const [assets, setAssets] = useState([]);
  const [existingAssets, setExistingAssets] = useState(task?.assets || []);
  const [kpi, setKPI] = useState({
    id: '',
    name: '',
    type: '',
    branch: '',
  });

  const [existingKPIs, setExistingKPIs] = useState({
    id: task?.kpi?.id || '',
    name: task?.kpi?.name || '',
    type: task?.kpi?.type || '',
    branch: task?.branch || '',
  });


  useEffect(() => {
    console.log("these are my tasks")
    console.log("Passes KPIs:", KPIs, task);
  }, []);

  useEffect(() => {
    if (task) {
      setExistingKPIs({
        id: task.kpi?.id || '',
        name: task.kpi?.name || '',
        type: task.kpi?.type || '',
        branch: task.branch || '',
      });
    }
  }, [task]);
  
  const [uploading, setUploading] = useState(false);

  const [createTask, { isLoading }] = useCreateTaskMutation();
  const [updateTask, { isLoading: isUpdating }] = useUpdateTaskMutation();

  const selectedKPI = KPIs.find((k) => k._id === kpi.id);
  const kpiType = selectedKPI?.type;
  const isImageUrl = (url) => {
    return /\.(jpg|jpeg|png|gif|webp)$/i.test(url);
  };

  const isImageFile = (file) => {
    return file.type.startsWith('image/');
  };

  const getFileNameFromUrl = (url) => {
    try {
      const decodedUrl = decodeURIComponent(url);
      return decodedUrl.substring(decodedUrl.lastIndexOf('/') + 1).split('?')[0];
    } catch {
      return 'File';
    }
  };

  const FilePreview = ({ file, index, isExisting, onRemove }) => {
    const isImage = isExisting ? isImageUrl(file) : isImageFile(file);
    const fileName = isExisting ? getFileNameFromUrl(file) : file.name;

    return (
      <div className="flex items-center justify-between bg-gray-50 p-2 rounded">
        <div className="flex items-center gap-3 flex-1">
          {isImage ? (
            <div className="relative w-12 h-12">
              <img
                src={isExisting ? file : URL.createObjectURL(file)}
                alt={fileName}
                className="w-12 h-12 object-cover rounded"
              />
            </div>
          ) : (
            <div className="w-12 h-12 flex items-center justify-center bg-gray-100 rounded">
              <BiFile className="w-6 h-6 text-gray-500" />
            </div>
          )}
          <span className="truncate max-w-xs">{fileName}</span>
        </div>
        <button
          type="button"
          onClick={() => onRemove(index)}
          className="text-red-500 hover:text-red-700 ml-2"
        >
          <BiX className="w-5 h-5" />
        </button>
      </div>
    );
  };

  const handleOnSubmit = async (data) => {
    // if (!kpi.id) {
    //   toast.error("Please select a KPI before submitting.");
    //   return;
    // }
  
    for (const file of assets) {
      setUploading(true);
      try {
        await uploadFile(file);
      } catch (error) {
        console.error("Error uploading file:", error.message);
        return;
      } finally {
        setUploading(false);
      }
    }

    const selectedDepartment = departments.find((d) => d._id === department);
    const departmentName = selectedDepartment ? selectedDepartment.name : '';
 
    try {
      const newData = {
        ...data,
        assets: [...existingAssets, ...uploadedFileURLs],
        team,
        stage,
        priority,
        department: departmentName,
        branch: kpi.branch,
        kpi: kpi.id
          ? {
              id: kpi.id,
              name: kpi.name,
              type: kpi.type,
            }
          : null,
      };

      //console.log("Submitted data:", newData);
  
      const res = task?._id
        ? await updateTask({ ...newData, _id: task._id }).unwrap()
        : await createTask(newData).unwrap();
  
      toast.success(res.message);
  
      setTimeout(() => {
        setOpen(false);
        window.location.reload(); 
      }, 500);
    } catch (err) {
      console.log(err);
      toast.error(err?.data?.message || err.error);
    }
  };

  const handleSelect = (e) => {
    const files = Array.from(e.target.files);
    setAssets(prevAssets => [...prevAssets, ...files]);
  };

  const removeNewAsset = (index) => {
    setAssets(prevAssets => prevAssets.filter((_, i) => i !== index));
  };

  const removeExistingAsset = (index) => {
    setExistingAssets(prevAssets => prevAssets.filter((_, i) => i !== index));
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleKPISelect = (selected) => {
    const selectedKPI = KPIs.find(k => k.name === selected);
    const branch = selectedKPI ? selectedKPI.branch : '';
    
    // Update existingKPIs instead of kpi when editing
    setExistingKPIs(selectedKPI ? {
      id: selectedKPI._id,
      name: selectedKPI.name,
      type: selectedKPI.type,
      branch: branch,
    } : {});
    
    // If you still want to use kpi for new task creation, you can keep it separate
    setKPI(selectedKPI ? {
      id: selectedKPI._id,
      name: selectedKPI.name,
      type: selectedKPI.type,
      branch: branch,
    } : {});
    
    setValue('branch', branch);
  };

  return (
    <ModalWrapper open={open} setOpen={setOpen}>
      <form onSubmit={handleSubmit(handleOnSubmit)} className="">
        <div className="flex justify-between items-center mb-4">
          <Dialog.Title as="h2" className="text-base font-bold leading-6 text-gray-900">
            {task ? "UPDATE TASK" : "ADD TASK"}
          </Dialog.Title>
          
          <button
            type="button"
            className="text-red-500 hover:text-red-700"
            onClick={handleClose}
          >
            <svg
              className="w-10 h-10"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="mt-2 flex flex-col gap-6">
          <Textbox
            placeholder="Objective title"
            type="text"
            name="title"
            label="Objective Title"
            className="w-full rounded"
            register={register("title", {
              required: "Title is required!",
            })}
            error={errors.title ? errors.title.message : ""}
          />

          <UserList 
            setTeam={setTeam} 
            setSelectedUsers={setSelectedUsers} 
            selectedUsers={selectedUsers} 
            team={team} 
            branch={branch} 
          />

          <div className="flex gap-4">
            <SelectList
              label="Objective Stage"
              lists={LISTS}
              selected={stage}
              setSelected={setStage}
            />
            <SelectList
              label="Priority Level"
              lists={PRIORITY}
              selected={priority}
              setSelected={setPriority}
            />
          </div>

          <div className="flex gap-4">
            <div className="w-full">
              <Textbox
                placeholder="Date"
                type="date"
                name="date"
                label="Objective Deadline"
                className="w-full rounded"
                register={register("date", {
                  required: "Date is required!",
                })}
                error={errors.date ? errors.date.message : ""}
              />
            </div>
            <div className="w-full flex items-center justify-center mt-4">
              <label
                className="flex items-center gap-1 text-base text-ascent-2 hover:text-ascent-1 cursor-pointer my-4"
                htmlFor="fileUpload"
              >
                <input
                  type="file"
                  className="hidden"
                  id="fileUpload"
                  onChange={handleSelect}
                  accept=".pdf, .jpg, .jpeg, .png"
                  multiple={true}
                />
                <BiImages />
                <span>Add Assets</span>
              </label>
            </div>
          </div>

          {/* Asset Preview Section */}
          {(assets.length > 0 || existingAssets.length > 0) && (
            <div className="border rounded-lg p-4">
              <h3 className="font-semibold mb-2">Selected Assets:</h3>
              <div className="space-y-2">
                {/* Existing Assets */}
                {existingAssets.map((asset, index) => (
                  <FilePreview
                    key={`existing-${index}`}
                    file={asset}
                    index={index}
                    isExisting={true}
                    onRemove={removeExistingAsset}
                  />
                ))}
                
                {/* New Assets */}
                {Array.from(assets).map((file, index) => (
                  <FilePreview
                    key={`new-${index}`}
                    file={file}
                    index={index}
                    isExisting={false}
                    onRemove={removeNewAsset}
                  />
                ))}
              </div>
            </div>
          )}

          <div className="relative w-full">
          <SelectList
            label="KPI"
            lists={KPIs.map(k => k.name)} // Ensure this lists all KPIs
            selected={task ? existingKPIs.name : kpi.name} // Use existingKPIs when editing, otherwise use kpi
            setSelected={handleKPISelect}
          />
          </div>
          
          {kpiType === "Metric" && (
            <div className="w-full">
              <Textbox
                placeholder="Metric Value"
                type="number"
                name="monetaryValue"
                label="Metric Value"
                className="w-full rounded"
                register={register("monetaryValue", {
                  required: "Metric value is required!",
                })}
                error={errors.monetaryValue ? errors.monetaryValue.message : ""}
              />
            </div>
          )}
          {kpiType === "Percentage" && (
            <div className="w-full">
              <Textbox
                placeholder="Percentage Value"
                type="number"
                name="percentValue"
                label="Percentage Value"
                className="w-full rounded"
                register={register("percentValue", {
                  required: "Percentage value is required!",
                })}
                error={errors.percentValue ? errors.percentValue.message : ""}
              />
            </div>
          )}
        </div>

        {isLoading || isUpdating || uploading ? (
          <div className="py-4">
            <Loading />
          </div>
        ) : (
          <div className="bg-gray-50 py-6 sm:flex sm:flex-row-reverse gap-4">
            <Button
              label="Submit"
              type="submit"
              className="bg-green-600 px-8 text-sm font-semibold text-white hover:bg-green-700 sm:w-auto"
            />
            <Button
              type="button"
              className="bg-white px-5 text-sm font-semibold text-gray-900 sm:w-auto"
              onClick={() => setOpen(false)}
              label="Cancel"
            />
          </div>
        )}
      </form>
    </ModalWrapper>
  );
};

export default AddMyTask;