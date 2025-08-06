import { Dialog } from "@headlessui/react";
import clsx from "clsx";
import { FaQuestion } from "react-icons/fa";
import { MdDelete, MdOutlineRestore, MdDeleteForever, MdRestoreFromTrash } from "react-icons/md";
import { Button, ModalWrapper } from "./";

export default function DeleteDialog({
  open,
  setOpen,
  msg,
  onClick = () => {},
  actionType = "delete", // Renamed from type to actionType for clarity
  setMsg = () => {},
  setType = () => {},
}) {
  const closeDialog = () => {
    setType("delete");
    setMsg(null);
    setOpen(false);
  };

  // Get the appropriate icon based on action type
  const getIcon = () => {
    switch (actionType) {
      case "restore":
        return <MdOutlineRestore size={60} />;
      case "restoreAll":
        return <MdRestoreFromTrash size={60} />;
      case "deleteAll":
        return <MdDeleteForever size={60} />;
      case "delete":
      default:
        return <MdDelete size={60} />;
    }
  };

  // Get the appropriate button text based on action type
  const getButtonText = () => {
    switch (actionType) {
      case "restore":
        return "Restore Item";
      case "restoreAll":
        return "Restore All";
      case "deleteAll":
        return "Delete All";
      case "delete":
      default:
        return "Delete Item";
    }
  };

  // Get the appropriate button and icon colors based on action type
  const getColors = () => {
    const isRestore = actionType === "restore" || actionType === "restoreAll";
    return {
      iconBg: isRestore ? "bg-green-100" : "bg-red-100",
      iconText: isRestore ? "text-green-600" : "text-red-600",
      buttonBg: isRestore 
        ? "bg-green-600 hover:bg-green-700" 
        : "bg-red-600 hover:bg-red-700"
    };
  };

  const colors = getColors();

  return (
    <>
      <ModalWrapper open={open} setOpen={closeDialog}>
        <div className='py-4 w-full flex flex-col gap-4 items-center justify-center'>
          <Dialog.Title as='h3' className=''>
            <p
              className={clsx(
                "p-3 rounded-full",
                colors.iconBg,
                colors.iconText
              )}
            >
              {getIcon()}
            </p>
          </Dialog.Title>

          <p className='text-center text-gray-500'>
            {msg ?? "Are you sure you want to delete the selected record?"}
          </p>

          <div className='bg-gray-50 py-3 sm:flex sm:flex-row-reverse gap-4'>
            <Button
              type='button'
              className={clsx(
                "px-8 text-sm font-semibold text-white sm:w-auto",
                colors.buttonBg
              )}
              onClick={onClick}
              label={getButtonText()}
            />

            <Button
              type='button'
              className='bg-white px-8 text-sm font-semibold text-gray-900 sm:w-auto border'
              onClick={() => closeDialog()}
              label='Cancel'
            />
          </div>
        </div>
      </ModalWrapper>
    </>
  );
}

// Keep the UserAction component unchanged
export function UserAction({ open, setOpen, onClick = () => {} }) {
  const closeDialog = () => {
    setOpen(false);
  };

  return (
    <>
      <ModalWrapper open={open} setOpen={closeDialog}>
        <div className='py-4 w-full flex flex-col gap-4 items-center justify-center'>
          <Dialog.Title as='h3' className=''>
            <p className={clsx("p-3 rounded-full ", "text-red-600 bg-red-200")}>
              <FaQuestion size={60} />
            </p>
          </Dialog.Title>

          <p className='text-center text-gray-500'>
            {"Are you sure you want to activate or deactive this account?"}
          </p>

          <div className='bg-gray-50 py-3 sm:flex sm:flex-row-reverse gap-4'>
            <Button
              type='button'
              className={clsx(
                " px-8 text-sm font-semibold text-white sm:w-auto",
                "bg-red-600 hover:bg-red-500"
              )}
              onClick={onClick}
              label={"Yes"}
            />

            <Button
              type='button'
              className='bg-white px-8 text-sm font-semibold text-gray-900 sm:w-auto border'
              onClick={() => closeDialog()}
              label='No'
            />
          </div>
        </div>
      </ModalWrapper>
    </>
  );
}