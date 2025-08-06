/**
 * Component to handle the chart data section of the report
 * This extracts the chart data and formats it for the PDF report
 */
export const ChartDataReport = ({
    doc,
    chartData,
    branchName,
    selectedKpi,
    kpiData,
    startY,
    margins,
    contentWidth,
  }) => {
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
  
    // If no chart data, return a message
    if (!chartData || !chartData.labels || chartData.labels.length === 0) {
      let yPos = startY
      yPos = addSectionHeader("OVERALL BRANCH PERFORMANCE", yPos)
  
      // Add a message with more context
      doc.setFontSize(10)
      doc.setTextColor("#b91c1c")
      doc.text("No performance data available for the selected branch and KPI.", margins.left, yPos + 10)
  
      // Add a note about possible reasons
      doc.setFontSize(9)
      doc.setTextColor("#64748b")
      doc.text(
        "This may be because no data exists for the selected combination or the data couldn't be accessed.",
        margins.left,
        yPos + 20,
      )
  
      return yPos + 30
    }
  
    // Get the selected KPI name if available
    const selectedKpiName =
      selectedKpi && kpiData ? kpiData.find((kpi) => kpi._id === selectedKpi)?.name || "Selected KPI" : "All KPIs"
  
    const selectedKpiType = selectedKpi && kpiData ? kpiData.find((kpi) => kpi._id === selectedKpi)?.type || "" : ""
  
    // Start adding content
    let yPos = startY
    yPos = addSectionHeader("OVERALL BRANCH PERFORMANCE", yPos)
  
    // Add subtitle with branch and KPI info
    doc.setFontSize(10)
    doc.setTextColor("#64748b")
    doc.setFont("helvetica", "italic")
    doc.text(
      `Branch: ${branchName} | KPI: ${selectedKpiName}${selectedKpiType ? ` (${selectedKpiType})` : ""}`,
      margins.left,
      yPos,
    )
    yPos += 10
  
    // Create a table for the performance data
    const tableData = []
  
    // Add table header
    tableData.push([
      { content: "Department", styles: { fontStyle: "bold", fillColor: [240, 249, 255] } },
      { content: "KPI", styles: { fontStyle: "bold", fillColor: [240, 249, 255] } },
      { content: "Achieved", styles: { fontStyle: "bold", fillColor: [240, 249, 255] } },
      { content: "Target", styles: { fontStyle: "bold", fillColor: [240, 249, 255] } },
      { content: "Progress", styles: { fontStyle: "bold", fillColor: [240, 249, 255] } },
    ])
  
    // Process chart data for the table
    for (let i = 0; i < chartData.labels.length; i++) {
      const departmentName = chartData.labels[i]
      const kpiName = chartData.kpiNames ? chartData.kpiNames[i] : "N/A"
      const achievedValue = chartData.datasets[0].data[i]
      const targetValue = chartData.targetValues[i]
  
      // Calculate progress percentage
      const progress = targetValue > 0 ? Math.round((achievedValue / targetValue) * 100) : 0
  
      // Determine progress color
      let progressColor
      if (progress >= 90)
        progressColor = [34, 197, 94] // Green
      else if (progress >= 70)
        progressColor = [59, 130, 246] // Blue
      else if (progress >= 50)
        progressColor = [245, 158, 11] // Orange
      else progressColor = [239, 68, 68] // Red
  
      // Add row to table
      tableData.push([
        departmentName,
        kpiName,
        achievedValue.toLocaleString(),
        targetValue.toLocaleString(),
        {
          content: `${progress}%`,
          styles: {
            fillColor: progressColor,
            textColor: [255, 255, 255],
            halign: "center",
            fontStyle: "bold",
          },
        },
      ])
    }
  
    // Generate the table
    doc.autoTable({
      startY: yPos,
      head: [],
      body: tableData,
      theme: "grid",
      styles: {
        fontSize: 8,
        cellPadding: 3,
      },
      columnStyles: {
        0: { cellWidth: 50 },
        1: { cellWidth: 40 },
        2: { cellWidth: 30, halign: "center" },
        3: { cellWidth: 30, halign: "center" },
        4: { cellWidth: 25, halign: "center" },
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
  
    yPos = doc.lastAutoTable.finalY + 15
  
    // Add a summary section
    doc.setFillColor("#f0f9ff") // Light blue background
    doc.setDrawColor("#bae6fd") // Blue border
    doc.roundedRect(margins.left, yPos, contentWidth, 40, 3, 3, "FD")
  
    // Add summary title
    doc.setFontSize(10)
    doc.setTextColor("#0369a1") // Blue text
    doc.setFont("helvetica", "bold")
    doc.text("Performance Summary", margins.left + 10, yPos + 10)
  
    // Calculate summary metrics
    const totalDepartments = chartData.labels.length
    const totalAchieved = chartData.datasets[0].data.reduce((sum, value) => sum + value, 0)
    const totalTarget = chartData.targetValues.reduce((sum, value) => sum + value, 0)
    const overallProgress = totalTarget > 0 ? Math.round((totalAchieved / totalTarget) * 100) : 0
  
    // Count departments by performance level
    const excellentCount = tableData.slice(1).filter((row) => Number.parseInt(row[4].content) >= 90).length
    const goodCount = tableData.slice(1).filter((row) => {
      const progress = Number.parseInt(row[4].content)
      return progress >= 70 && progress < 90
    }).length
    const averageCount = tableData.slice(1).filter((row) => {
      const progress = Number.parseInt(row[4].content)
      return progress >= 50 && progress < 70
    }).length
    const needsAttentionCount = tableData.slice(1).filter((row) => Number.parseInt(row[4].content) < 50).length
  
    // Add summary text
    doc.setFontSize(8)
    doc.setTextColor("#334155") // Slate text
    doc.setFont("helvetica", "normal")
  
    const summaryText = [
      `Total Departments: ${totalDepartments}`,
      `Overall Progress: ${overallProgress}%`,
      `Excellent: ${excellentCount} | Good: ${goodCount} | Average: ${averageCount} | Needs Attention: ${needsAttentionCount}`,
    ]
  
    summaryText.forEach((text, index) => {
      doc.text(text, margins.left + 10, yPos + 20 + index * 8)
    })
  
    return yPos + 50 // Return the new Y position
  }
  