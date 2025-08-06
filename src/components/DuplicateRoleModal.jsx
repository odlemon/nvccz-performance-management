import React, { useState, useEffect, useRef } from "react";
import { Button, ModalWrapperKPI } from "../components";
import { useDuplicateRoleMutation } from "../redux/slices/api/roleApiSlice";
import { toast } from "sonner";
import styles from '../pages/styles/RoleModal.module.css';
import { useGetBranchesQuery } from "../redux/slices/api/branchApiSlice";
import { ChevronDown } from "lucide-react";

const DuplicateRoleModal = ({ open, setOpen, refetch, role }) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedBranches, setSelectedBranches] = useState([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const { data: branches = [], isLoading: branchLoading, error: branchError } = useGetBranchesQuery();
  const [duplicateRole, { isLoading }] = useDuplicateRoleMutation();
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (open && role) {
      setName(role.name);
      setDescription(role.description);
    }
  }, [open, role]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectAll = (e) => {
    e.stopPropagation();
    if (selectedBranches.length === branches.length) {
      setSelectedBranches([]);
    } else {
      setSelectedBranches(branches.map(branch => branch._id));
    }
  };

  const handleBranchSelect = (e, branchId) => {
    e.stopPropagation();
    setSelectedBranches(prev => {
      if (prev.includes(branchId)) {
        return prev.filter(id => id !== branchId);
      } else {
        return [...prev, branchId];
      }
    });
  };

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      toast.error("Role name is required");
      return;
    }

    if (selectedBranches.length === 0) {
      toast.error("Please select at least one branch");
      return;
    }

    try {
      const promises = selectedBranches.map(branchId =>
        duplicateRole({
          name,
          description,
          branchId,
          permissions: role.permissions
        }).unwrap()
      );

      await Promise.all(promises);
      toast.success(`Role has been duplicated to ${selectedBranches.length} branches successfully`);
      setOpen(false);
      resetForm();
      refetch();
    } catch (err) {
      toast.error(err?.data?.message || err.error);
    }
  };

  const resetForm = () => {
    setName("");
    setDescription("");
    setSelectedBranches([]);
    setIsDropdownOpen(false);
  };

  const handleClose = () => {
    setOpen(false);
    resetForm();
  };

  const getSelectedBranchesText = () => {
    if (selectedBranches.length === 0) return "Select branches";
    if (selectedBranches.length === branches.length) return "All branches selected";
    return `${selectedBranches.length} branch${selectedBranches.length !== 1 ? 'es' : ''} selected`;
  };

  return (
<ModalWrapperKPI open={open} setOpen={setOpen} title="Duplicate Role" className={`w-3/4 max-w-4xl ${styles.modal}`}>
  <div className="relative">
    <button
      className={`absolute top-2 right-2 text-red-500 hover:text-red-700 transition-colors duration-200 ${styles.modalCloseButton}`}
      onClick={handleClose}
    >
      <svg
        className="w-8 h-8"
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

    <div
      className={`p-6 space-y-6 ${styles.modalContent}`}
      style={{
        maxHeight: '500px',   // Set the max height for the modal
        overflowY: 'auto',    // Enable vertical scrolling when content exceeds max height
      }}
    >
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Role Name</label>
        <input
          type="text"
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={`w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-150 ease-in-out ${styles.modalInput}`}
          required
          placeholder="Enter role name"
        />
      </div>

      <div className="mt-9">
        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <input
  id="description"
  type="text"
  value={description}
  onChange={(e) => setDescription(e.target.value)}
  className={`w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-150 ease-in-out ${styles.modalInput}`}
  maxLength="1000"
  placeholder="Enter role description"
/>
      </div>

      <div className="relative" ref={dropdownRef}>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Target Branches
        </label>
        <div
          onClick={toggleDropdown}
          className={`w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-white cursor-pointer flex justify-between items-center ${styles.modalInput}`}
        >
          <span className="text-sm text-gray-700">
            {getSelectedBranchesText()}
          </span>
          <ChevronDown 
            className={`w-5 h-5 transition-transform duration-200 ${isDropdownOpen ? 'transform rotate-180' : ''}`}
          />
        </div>

        {isDropdownOpen && (
          <div
            className={`absolute left-0 right-0 top-full bg-white border border-gray-300 rounded-md shadow-lg mt-1 ${styles.dropdownMenu}`}
            style={{
              maxHeight: '200px',  // Set max height for the dropdown
              overflowY: 'auto',   // Enable scrolling within the dropdown
            }}
          >
            <div className="sticky top-0 p-2 border-b border-gray-200 flex justify-between items-center bg-white z-10">
              <span className="text-sm font-medium text-gray-700">Select Branches</span>
              <button
                onClick={handleSelectAll}
                className="text-sm text-blue-600 hover:text-blue-800"
                type="button"
              >
                {selectedBranches.length === branches.length ? 'Deselect All' : 'Select All'}
              </button>
            </div>
            <div className={`${styles.scrollableContent}`}>
              {branches.map((branch) => (
                <div
                  key={branch._id}
                  className="flex items-center p-2 hover:bg-gray-50 cursor-pointer"
                  onClick={(e) => handleBranchSelect(e, branch._id)}
                >
                  <input
                    type="checkbox"
                    checked={selectedBranches.includes(branch._id)}
                    onChange={(e) => handleBranchSelect(e, branch._id)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    onClick={(e) => e.stopPropagation()}
                  />
                  <label className="ml-2 block text-sm text-gray-900">
                    {branch.name}
                  </label>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-end">
        <Button
          label="Submit"
          onClick={handleSubmit}
          disabled={isLoading || selectedBranches.length === 0 || !(name?.trim())}
          className={`px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition duration-150 ease-in-out ${styles.modalButton}`}
        >
          {isLoading ? "Adding..." : "Add Role"}
        </Button>
      </div>
    </div>
  </div>
</ModalWrapperKPI>

  );
};

export default DuplicateRoleModal;
