import { usePermissions } from "../../utils/PermissionsContext"
import moment from "moment"
import clsx from "clsx"
import { getInitials } from "../../utils"

export const UserTable = ({ users, selectedDepartment }) => {
  const { permissions } = usePermissions()
  const maxVisibleRows = 5
  const filteredUsers = selectedDepartment ? users.filter((user) => user.department === selectedDepartment) : users

  const TableHeader = () => (
    <thead className="bg-gray-50">
      <tr>
        <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
          Full Name
        </th>
        <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
          Department
        </th>
        <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
          Status
        </th>
        <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
          Created At
        </th>
      </tr>
    </thead>
  )

  const TableRow = ({ user }) => (
    <tr className="hover:bg-gray-50 transition-colors duration-150">
      <td className="py-3 px-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full text-white flex items-center justify-center text-sm bg-gradient-to-br from-green-500 to-green-400 shadow-sm">
            <span className="text-center font-medium">{getInitials(user?.name)}</span>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">{user.name}</p>
          </div>
        </div>
      </td>

      <td className="py-3 px-4 text-sm text-gray-500">{user.department}</td>

      <td className="py-3 px-4">
        <span
          className={clsx(
            "inline-block px-2.5 py-1 rounded-full text-xs font-medium",
            user?.isActive ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700",
          )}
        >
          {user?.isActive ? "Active" : "Disabled"}
        </span>
      </td>
      <td className="py-3 px-4 text-sm text-gray-500">{moment(user?.createdAt).fromNow()}</td>
    </tr>
  )

  if (!permissions.includes("can view team list")) {
    return <div className="py-10 text-center"></div>
  }

  return (
    <div className="w-full lg:w-2/3 bg-gradient-to-br from-white to-gray-50 px-6 py-6 shadow-sm rounded-xl border border-gray-100 hover:shadow-md transition-all duration-300 relative overflow-hidden">
      {/* Decorative accent */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-400 to-green-500"></div>
      <div className="absolute top-0 right-0 w-32 h-32 bg-green-50 rounded-full -mr-16 -mt-16 opacity-30"></div>

      <div className="flex items-center mb-5 relative">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-green-400 text-white flex items-center justify-center mr-3 shadow-sm">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" />
          </svg>
        </div>
        <div>
          <h4 className="text-xl font-bold text-gray-700">Recent Users</h4>
          <p className="text-xs text-gray-500">{filteredUsers.length} team members found</p>
        </div>
      </div>

      <div
        className="overflow-auto rounded-lg border border-gray-100 shadow-sm"
        style={{ maxHeight: `${maxVisibleRows * 70}px` }}
      >
        <table className="min-w-full bg-white">
          <TableHeader />
          <tbody className="divide-y divide-gray-100">
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user) => <TableRow key={user._id} user={user} />)
            ) : (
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
                      d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                    />
                  </svg>
                  No team members found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
