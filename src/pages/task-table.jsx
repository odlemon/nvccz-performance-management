import moment from "moment"
import clsx from "clsx"
import { PRIOTITYSTYELS } from "../utils"
import { usePermissions } from "../utils/PermissionsContext"

export const TaskTable = ({ tasks, selectedDepartment }) => {
  const { permissions } = usePermissions()
  const maxVisibleRows = 5
  const filteredTasks = selectedDepartment ? tasks.filter((task) => task.department === selectedDepartment) : tasks

  if (!permissions.includes("can view all tasks")) {
    return <div className="py-10 text-center"></div>
  }

  return (
    <div className="w-full md:w-2/3 bg-white h-fit px-2 md:px-6 py-4 shadow-md rounded">
      <h4 className="text-xl text-gray-500 font-bold mb-4">Recent Objectives</h4>
      <div className="overflow-auto" style={{ maxHeight: `${maxVisibleRows * 50}px` }}>
        <table className="min-w-full border-t border-b border-gray-200 dark:border-gray-700">
          <thead className="border-b border-gray-300 dark:border-gray-600">
            <tr className="text-black dark:text-white text-left">
              <th className="py-2">Title</th>
              <th className="py-2">Department</th>
              <th className="py-2">Stage</th>
              <th className="py-2">Due Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {filteredTasks.map((task) => (
              <tr key={task._id} className="text-gray-600 dark:text-gray-400 hover:bg-gray-400/10">
                <td className="py-2">{task.title}</td>
                <td className="py-2">{task.department}</td>
                <td>
                  <p className={clsx("w-fit px-3 py-1 rounded-full text-sm", PRIOTITYSTYELS?.[task.priority]?.bg)}>
                    {task.stage}
                  </p>
                </td>
                <td className="py-2 text-sm">{moment(task.date).fromNow()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

