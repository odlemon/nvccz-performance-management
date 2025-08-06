"use client"

import { useState, useEffect, useRef } from "react"
import { toast } from "sonner"
import { useUpdateKPIMutation } from "../redux/slices/api/kpiApiSlice"

const EditKPIModal = ({ open, setOpen, kpi, refetch }) => {
  const [name, setName] = useState("")
  const [type, setType] = useState("Metric")
  const [weightValue, setWeightValue] = useState("0")

  // Unit fields
  const [hasUnit, setHasUnit] = useState(false)
  const [unitCategory, setUnitCategory] = useState("Currency")
  const [unit, setUnit] = useState("")
  const [unitSymbol, setUnitSymbol] = useState("")
  const [unitPosition, setUnitPosition] = useState("suffix")

  const [updateKPI, { isLoading }] = useUpdateKPIMutation()
  const modalBodyRef = useRef(null)

  // Unit category options
  const unitCategories = ["Currency", "Weight", "Distance", "Percentage", "Count", "Time", "Other"]

  // Common units based on category
  const getUnitOptions = (category) => {
    switch (category) {
      case "Currency":
        return ["USD", "EUR", "GBP", "ZAR", "NAD"]
      case "Weight":
        return ["kg", "g", "lb", "oz", "ton"]
      case "Distance":
        return ["km", "m", "mi", "ft", "in"]
      case "Percentage":
        return ["%"]
      case "Count":
        return ["units", "items", "people"]
      case "Time":
        return ["hours", "days", "weeks", "months", "years"]
      case "Other":
        return []
      default:
        return []
    }
  }

  // Common symbols based on unit
  const getDefaultSymbol = (category, selectedUnit) => {
    if (category === "Currency") {
      switch (selectedUnit) {
        case "USD":
          return "$"
        case "EUR":
          return "€"
        case "GBP":
          return "£"
        case "ZAR":
          return "R"
        case "NAD":
          return "N$"
        default:
          return ""
      }
    } else if (category === "Weight") {
      return selectedUnit
    } else if (category === "Distance") {
      return selectedUnit
    } else if (category === "Percentage") {
      return "%"
    } else if (category === "Time") {
      return selectedUnit
    } else {
      return selectedUnit
    }
  }

  // Default position based on category
  const getDefaultPosition = (category) => {
    return category === "Currency" ? "prefix" : "suffix"
  }

  useEffect(() => {
    if (open && kpi) {
      console.log("KPI data received:", kpi)
      setName(kpi.name || "")
      setType(kpi.type || "Metric")

      // Handle MongoDB Decimal128 format
      if (kpi.weightValue) {
        if (typeof kpi.weightValue === "object" && kpi.weightValue.$numberDecimal) {
          setWeightValue(kpi.weightValue.$numberDecimal) // Keep as string
        } else if (typeof kpi.weightValue === "number") {
          setWeightValue(kpi.weightValue.toString()) // Convert to string
        } else {
          setWeightValue("0")
        }
      } else {
        setWeightValue("0")
      }

      // Initialize unit fields from KPI data
      setHasUnit(kpi.hasUnit || false)

      if (kpi.hasUnit) {
        setUnitCategory(kpi.unitCategory || "Currency")
        setUnit(kpi.unit || "")
        setUnitSymbol(kpi.unitSymbol || "")
        setUnitPosition(kpi.unitPosition || "suffix")
      } else {
        // Set default values for unit fields
        setUnitCategory("Currency")
        setUnit("")
        setUnitSymbol("")
        setUnitPosition("suffix")
      }

      console.log(
        "Setting weightValue to:",
        kpi.weightValue && kpi.weightValue.$numberDecimal ? kpi.weightValue.$numberDecimal : "0",
      )
    }
  }, [open, kpi])

  const handleUnitCategoryChange = (e) => {
    const category = e.target.value
    setUnitCategory(category)

    // Reset unit when category changes
    const unitOptions = getUnitOptions(category)
    setUnit(unitOptions.length > 0 ? unitOptions[0] : "")

    // Set default symbol and position
    if (unitOptions.length > 0) {
      setUnitSymbol(getDefaultSymbol(category, unitOptions[0]))
      setUnitPosition(getDefaultPosition(category))
    } else {
      setUnitSymbol("")
    }
  }

  const handleUnitChange = (e) => {
    const selectedUnit = e.target.value
    setUnit(selectedUnit)
    setUnitSymbol(getDefaultSymbol(unitCategory, selectedUnit))
  }

  // Handle weight input changes with proper decimal formatting
  const handleWeightChange = (e) => {
    const value = e.target.value

    // Allow empty string for better UX when clearing the field
    if (value === "") {
      setWeightValue("")
      return
    }

    // Replace comma with period for consistency
    const normalizedValue = value.replace(",", ".")

    // Only accept valid decimal numbers
    if (/^\d*\.?\d*$/.test(normalizedValue)) {
      // Ensure value doesn't exceed 1
      const numValue = Number.parseFloat(normalizedValue)
      if (!isNaN(numValue) && numValue > 1) {
        setWeightValue("1")
      } else {
        setWeightValue(normalizedValue)
      }
    }
  }

  // Handle focus on weight input - select all text
  const handleWeightFocus = (e) => {
    e.target.select()
  }

  const handleSubmit = async () => {
    // Convert weightValue to number for validation and submission
    const weightNumber = Number.parseFloat(weightValue)

    if (!name.trim() || isNaN(weightNumber) || weightNumber < 0 || weightNumber > 1) {
      toast.error("All fields are required and weightValue must be between 0 and 1")
      return
    }

    // Validate unit fields if hasUnit is true
    if (hasUnit && (!unitCategory || !unit || !unitSymbol)) {
      toast.error("Unit category, unit, and symbol are required when using units")
      return
    }

    try {
      const kpiData = {
        name,
        type,
        weightValue: weightNumber,
        hasUnit,
      }

      // Only include unit fields if hasUnit is true
      if (hasUnit) {
        kpiData.unitCategory = unitCategory
        kpiData.unit = unit
        kpiData.unitSymbol = unitSymbol
        kpiData.unitPosition = unitPosition
      }

      console.log("Updating KPI with data:", kpiData)
      await updateKPI({ id: kpi._id, data: kpiData }).unwrap()
      toast.success("KPI updated successfully")
      setOpen(false)
      resetForm()
      refetch()
    } catch (error) {
      console.error("Error updating KPI:", error)
      toast.error("Error updating KPI")
    }
  }

  const resetForm = () => {
    setName("")
    setType("Metric")
    setWeightValue("0") // Reset to string "0"

    // Reset unit fields
    setHasUnit(false)
    setUnitCategory("Currency")
    setUnit("")
    setUnitSymbol("")
    setUnitPosition("suffix")
  }

  const handleClose = () => {
    setOpen(false)
  }

  // Initialize unit options when unit category changes
  useEffect(() => {
    if (hasUnit) {
      const unitOptions = getUnitOptions(unitCategory)
      if (unitOptions.length > 0 && !unit) {
        setUnit(unitOptions[0])
        setUnitSymbol(getDefaultSymbol(unitCategory, unitOptions[0]))
      }
    }
  }, [unitCategory, unit, hasUnit])

  // Scroll to top when modal opens
  useEffect(() => {
    if (open && modalBodyRef.current) {
      modalBodyRef.current.scrollTop = 0
    }
  }, [open])

  // Handle ESC key to close
  useEffect(() => {
    const handleEscKey = (event) => {
      if (event.key === "Escape") {
        handleClose()
      }
    }

    if (open) {
      document.addEventListener("keydown", handleEscKey)
    }

    return () => {
      document.removeEventListener("keydown", handleEscKey)
    }
  }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/50">
      <div className="flex flex-col w-full max-w-[95%] sm:max-w-[85%] md:max-w-[75%] lg:max-w-[65%] xl:max-w-[60%] h-[95vh] sm:h-[90vh] bg-white rounded-xl shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Edit KPI</h2>
              <p className="text-xs sm:text-sm text-gray-600 hidden sm:block">Update Key Performance Indicator</p>
            </div>
          </div>
          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200" onClick={handleClose}>
            <svg
              className="w-5 h-5 text-gray-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Modal Body - Scrollable */}
        <div
          ref={modalBodyRef}
          className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6"
          style={{ scrollbarWidth: "thin" }}
        >
          {/* Info Banner */}
          <div className="flex items-start gap-3 p-3 sm:p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <p className="text-xs sm:text-sm text-green-800">
              Update the Key Performance Indicator details. Modify units and weight values to ensure accurate tracking
              and reporting.
            </p>
          </div>

          <div className="space-y-6">
            {/* Basic Information Section */}
            <div className="flex items-center gap-3 mb-4">
              <div className="w-6 h-6 bg-green-100 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              </div>
              <h3 className="text-base sm:text-lg font-medium text-gray-900">Basic Information</h3>
            </div>

            <div className="space-y-4 pl-0 sm:pl-9">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  KPI Name
                </label>
                <input
                  type="text"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200"
                  required
                  placeholder="Enter KPI name"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-2">
                    Type
                  </label>
                  <div className="relative">
                    <select
                      id="type"
                      value={type}
                      onChange={(e) => setType(e.target.value)}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 appearance-none bg-white"
                    >
                      <option value="Metric">Metric</option>
                      <option value="Percentage">Percentage</option>
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="weightValue" className="block text-sm font-medium text-gray-700 mb-2">
                    Weight Value (0 to 1)
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      id="weightValue"
                      value={weightValue}
                      onChange={handleWeightChange}
                      onFocus={handleWeightFocus}
                      className="w-full px-3 py-2.5 pr-8 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200"
                      required
                      placeholder="Enter weight value (e.g., 0.5)"
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-sm">
                      {weightValue && !isNaN(Number.parseFloat(weightValue)) ? (
                        Number.parseFloat(weightValue) <= 1 && Number.parseFloat(weightValue) >= 0 ? (
                          <span className="text-green-600">✓</span>
                        ) : (
                          <span className="text-red-600">!</span>
                        )
                      ) : (
                        ""
                      )}
                    </div>
                  </div>
                  <p className="mt-1 text-xs text-gray-500">
                    Value range: 0-1. Use either period (.) or comma (,) as decimal separator
                  </p>
                </div>
              </div>
            </div>

            {/* Unit of Measurement Section */}
            <div className="border-t pt-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-6 h-6 bg-green-100 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                    />
                  </svg>
                </div>
                <h3 className="text-base sm:text-lg font-medium text-gray-900">Unit of Measurement</h3>
              </div>

              <div className="space-y-4 pl-0 sm:pl-9">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="hasUnit"
                    checked={hasUnit}
                    onChange={(e) => setHasUnit(e.target.checked)}
                    className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                  />
                  <label htmlFor="hasUnit" className="ml-2 block text-sm font-medium text-gray-700">
                    This KPI has a unit of measurement
                  </label>
                </div>

                {hasUnit && (
                  <div className="space-y-4 pl-6 border-l-2 border-green-200 transition-all duration-300 ease-in-out">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="unitCategory" className="block text-sm font-medium text-gray-700 mb-2">
                          Unit Category
                        </label>
                        <div className="relative">
                          <select
                            id="unitCategory"
                            value={unitCategory}
                            onChange={handleUnitCategoryChange}
                            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 appearance-none bg-white"
                          >
                            {unitCategories.map((category) => (
                              <option key={category} value={category}>
                                {category}
                              </option>
                            ))}
                          </select>
                          <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                            <svg
                              className="w-4 h-4 text-gray-400"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                            </svg>
                          </div>
                        </div>
                      </div>

                      <div>
                        <label htmlFor="unit" className="block text-sm font-medium text-gray-700 mb-2">
                          Unit
                        </label>
                        {getUnitOptions(unitCategory).length > 0 ? (
                          <div className="relative">
                            <select
                              id="unit"
                              value={unit}
                              onChange={handleUnitChange}
                              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 appearance-none bg-white"
                            >
                              {getUnitOptions(unitCategory).map((unitOption) => (
                                <option key={unitOption} value={unitOption}>
                                  {unitOption}
                                </option>
                              ))}
                            </select>
                            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                              <svg
                                className="w-4 h-4 text-gray-400"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                              </svg>
                            </div>
                          </div>
                        ) : (
                          <input
                            type="text"
                            id="unit"
                            value={unit}
                            onChange={(e) => setUnit(e.target.value)}
                            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200"
                            placeholder="Enter custom unit"
                          />
                        )}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="unitSymbol" className="block text-sm font-medium text-gray-700 mb-2">
                        Unit Symbol
                      </label>
                      <input
                        type="text"
                        id="unitSymbol"
                        value={unitSymbol}
                        onChange={(e) => setUnitSymbol(e.target.value)}
                        className="w-full px-3 py-2.5 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200"
                        placeholder="Enter symbol (e.g., $, kg, km)"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-3">Symbol Position</label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200">
                          <input
                            type="radio"
                            id="prefix"
                            name="unitPosition"
                            value="prefix"
                            checked={unitPosition === "prefix"}
                            onChange={() => setUnitPosition("prefix")}
                            className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300"
                          />
                          <label htmlFor="prefix" className="ml-2 block text-sm text-gray-700 cursor-pointer">
                            Before value (e.g., $100)
                          </label>
                        </div>
                        <div className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200">
                          <input
                            type="radio"
                            id="suffix"
                            name="unitPosition"
                            value="suffix"
                            checked={unitPosition === "suffix"}
                            onChange={() => setUnitPosition("suffix")}
                            className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300"
                          />
                          <label htmlFor="suffix" className="ml-2 block text-sm text-gray-700 cursor-pointer">
                            After value (e.g., 100 kg)
                          </label>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <p className="text-sm font-medium text-gray-900 mb-2">Preview</p>
                      <p className="text-lg font-mono text-gray-700">
                        {unitPosition === "prefix" ? unitSymbol : ""} 1,234.56{" "}
                        {unitPosition === "suffix" ? unitSymbol : ""}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 p-4 sm:p-6 border-t bg-gray-50">
          <button
            type="button"
            onClick={handleClose}
            disabled={isLoading}
            className="w-full sm:w-auto px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isLoading}
            className="w-full sm:w-auto px-4 py-2.5 text-sm font-medium text-white bg-green-600 border border-transparent rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2"
          >
            {isLoading && (
              <svg
                className="animate-spin h-4 w-4 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
            )}
            {isLoading ? "Updating..." : "Update KPI"}
          </button>
        </div>
      </div>
    </div>
  )
}

export default EditKPIModal
