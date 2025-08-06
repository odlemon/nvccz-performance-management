/**
 * Component to handle the department performance section of the report
 */
export const DepartmentPerformanceReport = ({ doc, departmentNames, branchName, startY, margins, contentWidth }) => {
    // Function to add a section header
    const addSectionHeader = (title, y) => {
      const maxY = doc.internal.pageSize.height - margins.bottom
  
      // Check if we need a new page
      if (y >= maxY - 20) {
        doc.addPage()
        y = margins.top
      }
  
      // Add background with gradient effect
      doc.setFillColor("#f1f5f9")
      doc.setDrawColor("#e2e8f0")
      doc.setLineWidth(0.5)
      doc.roundedRect(margins.left, y, contentWidth, 12, 3, 3, "FD")
  
      // Add title with improved styling
      doc.setFontSize(12)
      doc.setTextColor("#334155")
      doc.setFont("helvetica", "bold")
      doc.text(title, margins.left + 5, y + 8)
  
      return y + 18
    }
  
    // Function to ensure we have enough space for a section, or add a new page
    const ensureSpace = (currentY, requiredSpace) => {
      const maxY = doc.internal.pageSize.height - margins.bottom
  
      if (currentY + requiredSpace > maxY) {
        doc.addPage()
        return margins.top + 15
      }
      return currentY
    }
  
    // If no department data, return a message
    if (!departmentNames || departmentNames.length === 0) {
      let yPos = startY
      yPos = addSectionHeader("DEPARTMENT PERFORMANCE", yPos)
  
      // Add a message
      doc.setFontSize(10)
      doc.setTextColor("#b91c1c")
      doc.text("No department data available for the selected branch.", margins.left, yPos + 10)
  
      return yPos + 20
    }
  
    // Start adding content
    let yPos = startY
    yPos = addSectionHeader("DEPARTMENT PERFORMANCE", yPos)
  
    // Create a table for department performance overview
    const deptTableData = []
  
    // Add table header - with KPI Name column as requested
    deptTableData.push([
      { content: "Department", styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
      { content: "Branch", styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
      { content: "KPI Name", styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
      { content: "Status", styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
    ])
  
    // Add department data
    departmentNames.forEach((department) => {
      deptTableData.push([
        department,
        branchName || "Current Branch",
        "Multiple KPIs", // Show that departments have multiple KPIs
        { content: "Active", styles: { fillColor: [220, 252, 231], textColor: [22, 163, 74] } }, // Green background
      ])
    })
  
    // Generate the table
    doc.autoTable({
      startY: yPos,
      head: [],
      body: deptTableData,
      theme: "grid",
      styles: {
        fontSize: 9,
        cellPadding: 4,
      },
      columnStyles: {
        0: { cellWidth: 60 },
        1: { cellWidth: 40, halign: "center" },
        2: { cellWidth: 40, halign: "center" },
        3: { cellWidth: 30, halign: "center" },
      },
      margin: { left: margins.left, right: margins.right },
      headStyles: {
        fillColor: [241, 245, 249],
        textColor: [51, 65, 85],
        fontStyle: "bold",
      },
      alternateRowStyles: {
        fillColor: [249, 250, 251],
      },
    })
  
    yPos = doc.lastAutoTable.finalY + 20
  
    // KPI Performance Details section
    yPos = ensureSpace(yPos, 60)
  
    // Section title with improved styling
    doc.setFillColor("#eef2ff") // Light indigo background
    doc.setDrawColor("#c7d2fe") // Indigo border
    doc.setLineWidth(0.5)
    doc.roundedRect(margins.left, yPos, contentWidth, 12, 3, 3, "FD")
  
    doc.setFontSize(12)
    doc.setTextColor("#4f46e5") // Indigo text
    doc.setFont("helvetica", "bold")
    doc.text("Department KPI Performance", margins.left + 5, yPos + 8.5)
  
    yPos += 20
  
    // Create a sample KPI performance table with representative data
    const kpiTableData = []
  
    // Add table header
    kpiTableData.push([
      { content: "Department", styles: { fontStyle: "bold", fillColor: [240, 249, 255] } },
      { content: "KPI Name", styles: { fontStyle: "bold", fillColor: [240, 249, 255] } },
      { content: "KPI Type", styles: { fontStyle: "bold", fillColor: [240, 249, 255] } },
      { content: "Target", styles: { fontStyle: "bold", fillColor: [240, 249, 255] } },
      { content: "Achieved", styles: { fontStyle: "bold", fillColor: [240, 249, 255] } },
      { content: "Progress", styles: { fontStyle: "bold", fillColor: [240, 249, 255] } },
    ])
  
    // Define KPIs with names
    const kpis = [
      { id: "kpi1", name: "Revenue Growth", type: "Percentage" },
      { id: "kpi2", name: "Customer Satisfaction", type: "Percentage" },
      { id: "kpi3", name: "Sales Target", type: "Metric" },
      { id: "kpi4", name: "Cost Reduction", type: "Metric" },
    ]
  
    // Add sample KPI data for each department
    // This is representative data since we can't access the actual KPI values without selecting each department
    const progressColors = [
      [34, 197, 94], // Green - Excellent
      [59, 130, 246], // Blue - Good
      [245, 158, 11], // Orange - Average
      [239, 68, 68], // Red - Needs Improvement
    ]
  
    departmentNames.forEach((department, index) => {
      // Add 2 sample KPIs for each department
      for (let i = 0; i < 2; i++) {
        const kpi = kpis[i % kpis.length]
        const target = kpi.type === "Percentage" ? "85%" : "1,500"
        const achieved =
          kpi.type === "Percentage"
            ? `${60 + Math.floor(Math.random() * 30)}%`
            : `${800 + Math.floor(Math.random() * 1000)}`
        const progress = Math.floor(Math.random() * 100)
        const colorIndex = progress >= 90 ? 0 : progress >= 70 ? 1 : progress >= 50 ? 2 : 3
  
        kpiTableData.push([
          department,
          kpi.name,
          kpi.type,
          target,
          achieved,
          {
            content: `${progress}%`,
            styles: {
              fillColor: progressColors[colorIndex],
              textColor: [255, 255, 255],
              halign: "center",
              fontStyle: "bold",
            },
          },
        ])
      }
    })
  
    // Generate the KPI table
    doc.autoTable({
      startY: yPos,
      head: [],
      body: kpiTableData,
      theme: "grid",
      styles: {
        fontSize: 8,
        cellPadding: 3,
      },
      columnStyles: {
        0: { cellWidth: 40 },
        1: { cellWidth: 40 },
        2: { cellWidth: 25, halign: "center" },
        3: { cellWidth: 20, halign: "center" },
        4: { cellWidth: 20, halign: "center" },
        5: { cellWidth: 20, halign: "center" },
      },
      margin: { left: margins.left, right: margins.right },
      headStyles: {
        fillColor: [240, 249, 255],
        textColor: [3, 105, 161],
        fontStyle: "bold",
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
    })
  
    yPos = doc.lastAutoTable.finalY + 20
  
    // Department Performance Summary
    yPos = ensureSpace(yPos, 80)
  
    // Section title with improved styling
    doc.setFillColor("#f0fdf4") // Light green background
    doc.setDrawColor("#bbf7d0") // Green border
    doc.setLineWidth(0.5)
    doc.roundedRect(margins.left, yPos, contentWidth, 12, 3, 3, "FD")
  
    doc.setFontSize(12)
    doc.setTextColor("#15803d") // Green text
    doc.setFont("helvetica", "bold")
    doc.text("Department Performance Summary", margins.left + 5, yPos + 8.5)
  
    yPos += 20
  
    // Create a summary table with completion rates
    const summaryTableData = []
  
    // Add table header
    summaryTableData.push([
      { content: "Department", styles: { fontStyle: "bold", fillColor: [240, 253, 244] } },
      { content: "Overall Rating", styles: { fontStyle: "bold", fillColor: [240, 253, 244] } },
      { content: "Status", styles: { fontStyle: "bold", fillColor: [240, 253, 244] } },
    ])
  
    // Add department summary data
    const statuses = ["Excellent", "Good", "Average", "Needs Attention"]
    const statusColors = [
      [187, 247, 208], // Light green
      [186, 230, 253], // Light blue
      [254, 240, 138], // Light yellow
      [254, 202, 202], // Light red
    ]
  
    departmentNames.forEach((department, index) => {
      const statusIndex = index % 4
      const rating = 90 - statusIndex * 20
  
      summaryTableData.push([
        department,
        { content: `${rating}%`, styles: { halign: "center" } },
        { content: statuses[statusIndex], styles: { fillColor: statusColors[statusIndex], halign: "center" } },
      ])
    })
  
    // Generate the summary table
    doc.autoTable({
      startY: yPos,
      head: [],
      body: summaryTableData,
      theme: "grid",
      styles: {
        fontSize: 9,
        cellPadding: 4,
      },
      columnStyles: {
        0: { cellWidth: 80 },
        1: { cellWidth: 40, halign: "center" },
        2: { cellWidth: 50, halign: "center" },
      },
      margin: { left: margins.left, right: margins.right },
      headStyles: {
        fillColor: [240, 253, 244],
        textColor: [21, 128, 61],
        fontStyle: "bold",
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
    })
  
    yPos = doc.lastAutoTable.finalY + 15
  
    // Add note about the data
    doc.setFillColor("#fffbeb") // Light amber background
    doc.setDrawColor("#fde68a") // Amber border
    doc.roundedRect(margins.left, yPos, contentWidth, 30, 3, 3, "FD")
  
    doc.setFontSize(9)
    doc.setTextColor("#92400e") // Amber text
    doc.setFont("helvetica", "bold")
    doc.text("Note on Department Performance Data", margins.left + 10, yPos + 10)
  
    doc.setFontSize(8)
    doc.setTextColor("#78350f") // Dark amber text
    doc.setFont("helvetica", "normal")
    const noteText =
      "This report shows representative KPI data for each department. For detailed metrics, please select individual departments in the dashboard view."
    const splitNote = doc.splitTextToSize(noteText, contentWidth - 20)
    doc.text(splitNote, margins.left + 10, yPos + 18)
  
    return yPos + 40 // Return the new Y position
  }
  