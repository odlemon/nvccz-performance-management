import { Calendar, FileText, Info } from "lucide-react"

const DetailsSection = ({ register, errors }) => {
  return (
    <div className="bg-white p-4 sm:p-6 rounded-xl border border-gray-200 shadow-sm space-y-5 mb-8">
      <div className="flex items-center mb-2">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center">
          <FileText className="w-5 h-5 mr-2 text-green-500" />
          Objective Details
        </h3>
        <div className="ml-auto flex items-center text-sm text-gray-500">
          <Info className="w-4 h-4 mr-1" />
          <span className="hidden sm:inline">Required fields are marked with *</span>
          <span className="sm:hidden">* Required</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="relative">
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
            Objective Title <span className="text-red-500">*</span>
          </label>
          <input
            id="title"
            type="text"
            placeholder="Enter objective title"
            className={`w-full px-3 py-2 sm:px-4 sm:py-3 rounded-lg border ${
              errors.title ? "border-red-300 focus:ring-red-500" : "border-gray-300 focus:ring-green-500"
            } focus:border-transparent focus:outline-none focus:ring-2 transition-all duration-200`}
            {...register("title", {
              required: "Title is required!",
            })}
          />
          {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>}
        </div>

        <div className="relative">
          <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">
            Deadline <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Calendar className="w-5 h-5 text-gray-400" />
            </div>
            <input
              id="date"
              type="date"
              className={`w-full pl-10 pr-3 py-2 sm:pr-4 sm:py-3 rounded-lg border ${
                errors.date ? "border-red-300 focus:ring-red-500" : "border-gray-300 focus:ring-green-500"
              } focus:border-transparent focus:outline-none focus:ring-2 transition-all duration-200`}
              {...register("date", {
                required: "Deadline is required!",
              })}
            />
          </div>
          {errors.date && <p className="mt-1 text-sm text-red-600">{errors.date.message}</p>}
        </div>
      </div>

      <div className="relative">
        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
          Description <span className="text-red-500">*</span>
        </label>
        <textarea
          id="description"
          placeholder="Provide a detailed description of the objective"
          className={`w-full px-3 py-2 sm:px-4 sm:py-3 rounded-lg border ${
            errors.description ? "border-red-300 focus:ring-red-500" : "border-gray-300 focus:ring-green-500"
          } focus:border-transparent focus:outline-none focus:ring-2 transition-all duration-200 resize-y min-h-[100px]`}
          rows="4"
          {...register("description", {
            required: "Description is required!",
          })}
        />
        {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>}
      </div>
    </div>
  )
}

export default DetailsSection
