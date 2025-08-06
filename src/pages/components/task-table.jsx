import { usePermissions } from "../../utils/PermissionsContext"
import moment from "moment"
import clsx from "clsx"
import { PRIOTITYSTYELS } from "../../utils"

export const TaskTable = ({ tasks, selectedDepartment }) => {
  const { permissions } = usePermissions()
  const maxVisibleRows = 5
  const filteredTasks = selectedDepartment ? tasks.filter((task) => task.department === selectedDepartment) : tasks

  if (!permissions.includes("can view all tasks")) {
    return <div className="py-10 text-center"></div>
  }

  return (
    <div className="w-full md:w-2/3 bg-gradient-to-br from-white to-gray-50 px-6 py-6 shadow-sm rounded-xl border border-gray-100 hover:shadow-md transition-all duration-300 relative overflow-hidden">
      {/* Decorative accent */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-400 to-green-500"></div>
      <div className="absolute top-0 right-0 w-32 h-32 bg-green-50 rounded-full -mr-16 -mt-16 opacity-30"></div>

      <div className="flex items-center mb-5 relative">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-green-400 text-white flex items-center justify-center mr-3 shadow-sm">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
            <path
              fillRule="evenodd"
              d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z"
              clipRule="evenodd"
            />
          </svg>
        </div>
        <div>
          <h4 className="text-xl font-bold text-gray-700">Recent Objectives</h4>
          <p className="text-xs text-gray-500">{filteredTasks.length} objectives found</p>
        </div>
      </div>

      <div
        className="overflow-auto rounded-lg border border-gray-100 shadow-sm"
        style={{ maxHeight: `${maxVisibleRows * 60}px` }}
      >
        <table className="min-w-full bg-white">
          <thead className="bg-gray-50">
            <tr>
              <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
                Title
              </th>
              <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
                Department
              </th>
              <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
                Stage
              </th>
              <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
                Due Date
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredTasks.map((task) => (
              <tr key={task._id} className="hover:bg-gray-50 transition-colors duration-150">
                <td className="py-3 px-4 text-sm font-medium text-gray-700">{task.title}</td>
                <td className="py-3 px-4 text-sm text-gray-500">{task.department}</td>
                <td className="py-3 px-4">
                  <span
                    className={clsx(
                      "inline-block px-2.5 py-1 rounded-full text-xs font-medium",
                      PRIOTITYSTYELS?.[task.priority]?.bg || "bg-gray-100 text-gray-600",
                    )}
                  >
                    {task.stage}
                  </span>
                </td>
                <td className="py-3 px-4 text-sm text-gray-500">{moment(task.date).fromNow()}</td>
              </tr>
            ))}
            {filteredTasks.length === 0 && (
              <tr>
                <td colSpan="4" className="py-8 text-center text-gray-500">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-10 w-10 mx-auto text-gray-400 mb-2"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                    />
                  </svg>
                  No objectives found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
