"use client"

import { CheckCircle, List } from "lucide-react"

const StatusSection = ({ stage, setStage, priority, setPriority, LISTS, PRIORITY }) => {
  return (
    <div className="bg-white p-4 sm:p-6 rounded-xl border border-gray-200 shadow-sm mb-8">
      <div className="flex items-center mb-4">
        <div className="w-9 h-9 rounded-full bg-gradient-to-r from-green-500/20 to-green-400/20 flex items-center justify-center mr-3">
          <List className="text-green-500 w-5 h-5" />
        </div>
        <h3 className="text-lg font-semibold text-gray-800">Status & Priority</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h4 className="font-medium text-gray-700 mb-3">Objective Stage</h4>
          <div className="space-y-2">
            {LISTS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setStage(item)}
                className={`w-full flex items-center justify-between p-2.5 sm:p-3 rounded-lg border transition-all ${
                  stage === item
                    ? "border-green-500 bg-gradient-to-r from-green-500/10 to-green-400/10 text-green-500"
                    : "border-gray-200 hover:bg-gray-50"
                }`}
              >
                <span className="font-medium">{item}</span>
                {stage === item && <CheckCircle className="text-green-500 w-5 h-5" />}
              </button>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-medium text-gray-700 mb-3">Priority Level</h4>
          <div className="space-y-2">
            {PRIORITY.map((item) => {
              let colorClass = "border-gray-200 hover:bg-gray-50"
              let textClass = ""
              let iconColor = ""
              let bgColor = ""

              if (priority === item) {
                if (item === "HIGH") {
                  colorClass = "border-red-300"
                  bgColor = "bg-red-50"
                  textClass = "text-red-700"
                  iconColor = "text-red-500"
                } else if (item === "MEDIUM") {
                  colorClass = "border-amber-300"
                  bgColor = "bg-amber-50"
                  textClass = "text-amber-700"
                  iconColor = "text-amber-500"
                } else {
                  colorClass = "border-green-500"
                  bgColor = "bg-gradient-to-r from-green-500/10 to-green-400/10"
                  textClass = "text-green-500"
                  iconColor = "text-green-500"
                }
              }

              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setPriority(item)}
                  className={`w-full flex items-center justify-between p-2.5 sm:p-3 rounded-lg border transition-all ${colorClass} ${bgColor} ${textClass}`}
                >
                  <span className="font-medium flex items-center">
                    {item === "HIGH" && <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>}
                    {item === "MEDIUM" && <span className="w-2 h-2 bg-amber-500 rounded-full mr-2"></span>}
                    {item === "LOW" && <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>}
                    {item}
                  </span>
                  {priority === item && <CheckCircle className={`${iconColor} w-5 h-5`} />}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

export default StatusSection
