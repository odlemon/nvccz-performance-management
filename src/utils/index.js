export const formatDate = (date) => {

  const month = date.toLocaleString("en-US", { month: "short" });
  const day = date.getDate();
  const year = date.getFullYear();

  const formattedDate = `${day}-${month}-${year}`;

  return formattedDate;
};

export function dateFormatter(dateString) {
  const inputDate = new Date(dateString);

  if (isNaN(inputDate)) {
    return "Invalid Date";
  }

  const year = inputDate.getFullYear();
  const month = String(inputDate.getMonth() + 1).padStart(2, "0");
  const day = String(inputDate.getDate()).padStart(2, "0");

  const formattedDate = `${year}-${month}-${day}`;
  return formattedDate;
}

export function getInitials(fullName) {
  // Return empty string for falsy or empty input
  if (!fullName || typeof fullName !== "string") return ""; 

  // Split the full name into an array of names
  const names = fullName.trim().split(" ").filter(Boolean); // Filter out empty strings

  // Check if there are names to process
  if (names.length === 0) return ""; // Handle case with no names

  // Get the first letter of the first two names and convert to uppercase
  const initials = names.slice(0, 2).map(name => name.charAt(0).toUpperCase());

  // Join the initials into a single string
  return initials.join("");
}

export const updateURL = ({ searchTerm, navigate, location }) => {
  const params = new URLSearchParams();

  if (searchTerm) {
    params.set("search", searchTerm);
  }

  const newURL = `${location?.pathname}?${params.toString()}`;
  navigate(newURL, { replace: true });

  return newURL;
};

export const PRIOTITYSTYELS = {
  high: "text-red-600",
  medium: "text-yellow-600",
  low: "text-blue-600",
};

export const TASK_TYPE = {
  todo: "bg-blue-600",
  "in progress": "bg-yellow-600",
  completed: "bg-green-600",
  "overdue": "bg-red-600",
};



export const BGS = [
  "bg-blue-600",
  "bg-yellow-600",
  "bg-red-600",
  "bg-green-600",
];


// Helper function to format values with unit symbols
export const formatValueWithUnit = (task, value, isPercentage = false) => {
  if (!task || value === undefined || value === null) return ""

  // For Percentage type KPIs
  if (isPercentage) {
    const formattedValue = `${task?.ruleset ? task.ruleset + " " : ""}${value?.toFixed(2)}`

    // Check if KPI has unit symbol
    if (task?.kpi?.unitSymbol) {
      if (task?.kpi?.unitPosition === "prefix") {
        return `${task.kpi.unitSymbol}${formattedValue}`
      } else {
        return `${formattedValue}${task.kpi.unitSymbol}`
      }
    }

    // Default to % for percentage types
    return `${formattedValue}%`
  }
  // For Metric type KPIs
  else {
    const formattedValue = value?.toFixed(2)

    // Check if KPI has unit symbol and position
    if (task?.kpi?.unitSymbol) {
      if (task?.kpi?.unitPosition === "prefix") {
        return `${task.kpi.unitSymbol}${formattedValue}`
      } else {
        return `${formattedValue}${task.kpi.unitSymbol}`
      }
    }

    // Check if we can infer a unit symbol from the KPI name
    if (task?.kpi?.name) {
      const kpiName = task.kpi.name.toLowerCase()
      if (
        kpiName.includes("dollar") ||
        kpiName.includes("cost") ||
        kpiName.includes("revenue") ||
        kpiName.includes("price") ||
        kpiName.includes("sale")
      ) {
        return `$${formattedValue}`
      }
    }

    // No unit symbol, just show the value
    return formattedValue
  }
}
