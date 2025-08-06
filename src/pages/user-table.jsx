import moment from "moment"
import clsx from "clsx"
import { getInitials } from "../utils"
import { usePermissions } from "../utils/PermissionsContext"

export const UserTable = ({ users, selectedDepartment }) => {
  const { permissions } = usePermissions()
  const maxVisibleRows = 5
  const filteredUsers = selectedDepartment ? users.filter((user) => user.department === selectedDepartment) : users

  const TableHeader = () => (
    <thead className="border-b border-gray-300 dark:border-gray-600">
      <tr className="text-black dark:text-white text-left">
        <th className="py-2">Full Name</th>
        <th className="py-2">Department</th>
        <th className="py-2">Status</th>
        <th className="py-2">Created At</th>
      </tr>
    </thead>
  )

  const TableRow = ({ user }) => (
    <tr className="border-b border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-400/10">
      <td className="py-2">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full text-white flex items-center justify-center text-sm bg-violet-700">
            <span className="text-center">{getInitials(user?.name)}</span>
          </div>
          <div>
            <p> {user.name}</p>
          </div>
        </div>
      </td>

      <td className="py-2">{user.department}</td>

      <td>
        <p className={clsx("w-fit px-3 py-1 rounded-full text-sm", user?.isActive ? "bg-blue-200" : "bg-yellow-100")}>
          {user?.isActive ? "Active" : "Disabled"}
        </p>
      </td>
      <td className="py-2 text-sm">{moment(user?.createdAt).fromNow()}</td>
    </tr>
  )

  if (!permissions.includes("can view team list")) {
    return <div className="py-10 text-center"></div>
  }

  return (
    <div className="w-full md:w-1/3 bg-white h-fit px-2 md:px-6 py-4 shadow-md rounded">
      <h4 className="text-xl text-gray-500 font-bold mb-4">Recent Users</h4>
      <div className="overflow-auto" style={{ maxHeight: `${maxVisibleRows * 70}px` }}>
        <table className="min-w-full border-t border-b border-gray-200 dark:border-gray-700">
          <TableHeader />
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {filteredUsers.map((user) => (
              <TableRow key={user._id} user={user} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

