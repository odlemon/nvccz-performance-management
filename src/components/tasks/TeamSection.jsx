import { Info, Users } from "lucide-react"
import UserList from "./UsersSelect"

const TeamSection = ({ team, setTeam, selectedUsers, setSelectedUsers, branch }) => {
  return (
    <div className="bg-white p-4 sm:p-6 rounded-xl border border-gray-200 shadow-sm mb-8">
      <div className="flex items-center mb-4">
        <div className="w-9 h-9 rounded-full bg-gradient-to-r from-green-500/20 to-green-400/20 flex items-center justify-center mr-3">
          <Users className="text-green-500 w-5 h-5" />
        </div>
        <h3 className="text-lg font-semibold text-gray-800">Team Assignment</h3>
      </div>

      <div className="bg-gradient-to-r from-green-500/10 to-green-400/10 p-3 sm:p-4 rounded-lg mb-5 flex items-start">
        <Info className="text-green-500 mt-0.5 mr-2 flex-shrink-0 w-5 h-5" />
        <p className="text-sm text-gray-700">
          Assign team members to this objective. They will receive email notifications when assigned.
        </p>
      </div>

      <UserList
        setTeam={setTeam}
        setSelectedUsers={setSelectedUsers}
        selectedUsers={selectedUsers}
        team={team}
        branch={branch}
      />
    </div>
  )
}

export default TeamSection
