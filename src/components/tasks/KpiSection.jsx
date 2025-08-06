"use client"

import { useState, useEffect, useRef } from "react"
import { AlertTriangle, BarChart2, ChevronDown, Percent, Search, X } from "lucide-react"

const KpiSection = ({
  register,
  errors,
  KPIs,
  isEditMode,
  existingKPIs,
  kpi,
  handleKPISelect,
  kpiType,
  percentValue,
  percentageOperator,
  setPercentageOperator,
  handlePercentValueChange,
  PERCENTAGE_OPERATORS,
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const dropdownRef = useRef(null)
  const searchInputRef = useRef(null)

  // Filter KPIs based on search term
  const filteredKPIs = KPIs.filter((k) => k.name.toLowerCase().includes(searchTerm.toLowerCase()))

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isDropdownOpen && searchInputRef.current) {
      searchInputRef.current.focus()
    }
  }, [])

  // Only show selected KPI name if we're in edit mode or if user has explicitly selected one
  const selectedKpiName = isEditMode ? existingKPIs.name : kpi.name
  const selectedKpi = isEditMode ? existingKPIs : kpi

  return (
    <div className="bg-white p-4 sm:p-6 rounded-xl border border-gray-200 shadow-sm mb-8">
      <div className="flex items-center mb-4">
        <div className="w-9 h-9 rounded-full bg-gradient-to-r from-green-500/20 to-green-400/20 flex items-center justify-center mr-3">
          <BarChart2 className="text-green-500 w-5 h-5" />
        </div>
        <h3 className="text-lg font-semibold text-gray-800">KPI Information</h3>
      </div>

      <div className="space-y-6">
        {/* Enhanced KPI Selector with better scrolling */}
        <div className="relative" ref={dropdownRef}>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select KPI <span className="text-red-500">*</span>
          </label>

          <button
            type="button"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className={`w-full flex items-center justify-between p-3 rounded-lg border ${
              isDropdownOpen ? "border-green-500 ring-2 ring-green-500/20" : "border-gray-300 hover:border-gray-400"
            } bg-white text-left transition-all duration-200`}
          >
            <div className="flex items-center">
              {selectedKpiName ? (
                <>
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-green-500/20 to-green-400/20 flex items-center justify-center mr-3">
                    <BarChart2 className="text-green-500 w-4 h-4" />
                  </div>
                  <div className="flex items-center">
                    {selectedKpi.unitSymbol && selectedKpi.unitPosition === "prefix" && (
                      <span className="text-gray-600 mr-1">{selectedKpi.unitSymbol}</span>
                    )}
                    <span className="font-medium text-gray-800">{selectedKpiName}</span>
                    {selectedKpi.unitSymbol && selectedKpi.unitPosition === "suffix" && (
                      <span className="text-gray-600 ml-1">{selectedKpi.unitSymbol}</span>
                    )}
                  </div>
                </>
              ) : (
                <span className="text-gray-500">Select a KPI...</span>
              )}
            </div>
            <ChevronDown
              className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${
                isDropdownOpen ? "transform rotate-180" : ""
              }`}
            />
          </button>

          {/* Dropdown Menu */}
          {isDropdownOpen && (
            <div className="absolute z-10 mt-1 w-full bg-white rounded-lg border border-gray-200 shadow-lg overflow-hidden">
              {/* Search Bar */}
              <div className="sticky top-0 bg-white p-2 border-b border-gray-100">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    placeholder="Search KPIs..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-md border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 text-sm"
                    style={{ outline: "none" }}
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      onClick={() => setSearchTerm("")}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* KPI List with improved scrolling */}
              <div
                className="overflow-y-auto max-h-[250px] py-1"
                style={{
                  scrollbarWidth: "thin",
                  scrollbarColor: "#d1d5db #f3f4f6",
                }}
              >
                {filteredKPIs.length > 0 ? (
                  filteredKPIs.map((kpiItem, index) => (
                    <button
                      key={kpiItem._id || index}
                      type="button"
                      onClick={() => {
                        handleKPISelect(kpiItem.name)
                        setIsDropdownOpen(false)
                        setSearchTerm("")
                      }}
                      className={`w-full text-left px-3 py-2.5 hover:bg-gray-50 flex items-center ${
                        (isEditMode ? existingKPIs.name === kpiItem.name : kpi.name === kpiItem.name)
                          ? "bg-gradient-to-r from-green-500/10 to-green-400/10 text-green-500"
                          : "text-gray-700"
                      }`}
                    >
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center mr-2.5 ${
                          (isEditMode ? existingKPIs.name === kpiItem.name : kpi.name === kpiItem.name)
                            ? "bg-gradient-to-r from-green-500/20 to-green-400/20"
                            : "bg-gray-100"
                        }`}
                      >
                        <BarChart2
                          className={`w-3.5 h-3.5 ${
                            (isEditMode ? existingKPIs.name === kpiItem.name : kpi.name === kpiItem.name)
                              ? "text-green-500"
                              : "text-gray-500"
                          }`}
                        />
                      </div>
                      <div>
                        <div className="font-medium flex items-center">
                          {kpiItem.unitSymbol && kpiItem.unitPosition === "prefix" && (
                            <span className="text-gray-500 mr-1">{kpiItem.unitSymbol}</span>
                          )}
                          {kpiItem.name}
                          {kpiItem.unitSymbol && kpiItem.unitPosition === "suffix" && (
                            <span className="text-gray-500 ml-1">{kpiItem.unitSymbol}</span>
                          )}
                        </div>
                        <div className="text-xs text-gray-500">Type: {kpiItem.type}</div>
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="px-3 py-4 text-center text-gray-500">No KPIs found matching "{searchTerm}"</div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Metric Value Input - Ensuring default is 0 */}
        {kpiType === "Metric" && (
          <div className="bg-gradient-to-r from-green-500/10 to-green-400/10 p-4 sm:p-5 rounded-lg border border-green-500/30">
            <label htmlFor="monetaryValue" className="block text-sm font-medium text-gray-700 mb-2">
              Metric Value <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              </div>
              <input
                id="monetaryValue"
                type="number"
                placeholder="0"
                defaultValue={0}
                className={`w-full pl-10 pr-3 py-2.5 sm:py-3 rounded-lg border ${
                  errors.monetaryValue ? "border-red-300 focus:ring-red-500" : "border-gray-300 focus:ring-green-500"
                } focus:border-transparent focus:outline-none focus:ring-2 transition-all duration-200 bg-white`}
                {...register("monetaryValue", {
                  required: "Metric value is required!",
                  value: 0,
                })}
              />
              {errors.monetaryValue && (
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <X className="h-5 w-5 text-red-500" />
                </div>
              )}
            </div>
            {errors.monetaryValue && <p className="mt-1 text-sm text-red-600">{errors.monetaryValue.message}</p>}
          </div>
        )}

        {/* Percentage Value Input - Ensuring default is 0 */}
        {kpiType === "Percentage" && (
          <div className="bg-gradient-to-r from-green-500/10 to-green-400/10 p-4 sm:p-5 rounded-lg border border-green-500/30 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div className="md:col-span-2">
                <label htmlFor="percentValue" className="block text-sm font-medium text-gray-700 mb-2">
                  Percentage Value <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    id="percentValue"
                    type="number"
                    placeholder="0"
                    defaultValue={0}
                    className={`w-full px-3 py-2.5 sm:py-3 rounded-lg border ${
                      errors.percentValue ? "border-red-300 focus:ring-red-500" : "border-gray-300 focus:ring-green-500"
                    } focus:border-transparent focus:outline-none focus:ring-2 transition-all duration-200 bg-white`}
                    {...register("percentValue", {
                      required: "Percentage value is required!",
                      max: {
                        value: 100,
                        message: "Percentage cannot exceed 100",
                      },
                      onChange: handlePercentValueChange,
                      value: 0,
                    })}
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                    <Percent className="w-5 h-5 text-gray-500" />
                  </div>
                  {errors.percentValue && (
                    <div className="absolute inset-y-0 right-8 flex items-center pointer-events-none">
                      <X className="h-5 w-5 text-red-500" />
                    </div>
                  )}
                </div>
                {errors.percentValue && <p className="mt-1 text-sm text-red-600">{errors.percentValue.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Operator</label>
                <div className="flex border border-gray-300 rounded-lg overflow-hidden shadow-sm">
                  {PERCENTAGE_OPERATORS.map((op) => {
                    // Only disable ">" when value is 100
                    const isDisabled = op === ">" && Number.parseFloat(percentValue) === 100

                    return (
                      <button
                        key={op}
                        type="button"
                        disabled={isDisabled}
                        className={`flex-1 py-2.5 sm:py-3 text-center transition-all duration-200 ${
                          percentageOperator === op
                            ? "bg-gradient-to-r from-green-500 to-green-400 text-white font-medium shadow-inner"
                            : isDisabled
                              ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                              : "bg-white text-gray-700 hover:bg-gray-50"
                        }`}
                        onClick={() => !isDisabled && setPercentageOperator(op)}
                      >
                        {op}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Simple explanation - Only show if a value is entered */}
            {percentValue > 0 && (
              <div className="bg-white p-3 rounded-lg border border-gray-200 text-sm text-gray-600">
                <p>
                  This means the target is{" "}
                  <span className="font-medium">
                    {percentageOperator} {percentValue}%
                  </span>
                </p>
              </div>
            )}

            {Number.parseFloat(percentValue) === 100 && (
              <div className="flex items-center p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-amber-500 mr-2 flex-shrink-0" />
                <p className="text-sm text-amber-700">
                  Note: "&gt;" operator is disabled at 100% since you cannot achieve more than 100%.
                </p>
              </div>
            )}
          </div>
        )}

        {/* No KPI type warning */}
        {!kpiType && selectedKpiName && (
          <div className="bg-amber-50 p-4 rounded-lg border border-amber-200 flex items-start">
            <AlertTriangle className="h-5 w-5 text-amber-500 mr-2 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-amber-700">
              The selected KPI doesn't have a recognized type. Please select a different KPI or contact support.
            </p>
          </div>
        )}

        {/* Guidance message when no KPI is selected */}
        {!selectedKpiName && (
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 flex items-start">
            <BarChart2 className="h-5 w-5 text-blue-500 mr-2 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-blue-700">
              Please select a KPI to continue. KPIs help track and measure the success of your objectives.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default KpiSection