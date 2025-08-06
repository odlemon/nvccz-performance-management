/**
 * Component to handle the branch overview section of the report
 */
export const BranchOverviewReport = ({ doc, data, selectedBranch, branchName, startY, margins, contentWidth }) => {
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
  
    // Calculate totals based on selected branch
    const totals = data?.tasks?.byBranch[selectedBranch] || {}
  
    // Branch overview stats
    const stats = [
      { label: "Total Objectives", total: totals.total || 0, color: "#1d4ed8" },
      { label: "Completed Objectives", total: totals.stages?.completed || 0, color: "#0f766e" },
      { label: "Objectives In Progress", total: totals.stages?.["in progress"] || 0, color: "#f59e0b" },
      { label: "To Dos", total: totals.stages?.todo || 0, color: "#be185d" },
    ]
  
    // Calculate completion rate
    const completionRate = totals.total > 0 ? (((totals.stages?.completed || 0) / totals.total) * 100).toFixed(1) : 0
  
    // Calculate progress rate (excluding todos)
    const progressRate = totals.total > 0 ? (((totals.stages?.["in progress"] || 0) / totals.total) * 100).toFixed(1) : 0
  
    // Calculate pending rate
    const pendingRate = totals.total > 0 ? (((totals.stages?.todo || 0) / totals.total) * 100).toFixed(1) : 0
  
    // Calculate overdue rate if available
    const overdueRate =
      totals.total > 0 && totals.stages?.overdue ? ((totals.stages.overdue / totals.total) * 100).toFixed(1) : 0
  
    // Start adding content
    let yPos = startY
    yPos = addSectionHeader("BRANCH OVERVIEW", yPos)
  
    // Add subtitle with branch name
    doc.setFontSize(10)
    doc.setTextColor("#64748b")
    doc.setFont("helvetica", "italic")
    doc.text(`Branch: ${branchName || "All Branches"}`, margins.left, yPos)
    yPos += 10
  
    // Create a modern metrics dashboard
    // First, create a metrics table with all the key metrics
    const metricsTableData = [
      [
        {
          content: "METRIC",
          styles: {
            fontStyle: "bold",
            fillColor: [241, 245, 249],
            textColor: [51, 65, 85],
          },
        },
        {
          content: "VALUE",
          styles: {
            fontStyle: "bold",
            fillColor: [241, 245, 249],
            textColor: [51, 65, 85],
            halign: "center",
          },
        },
        {
          content: "PERCENTAGE",
          styles: {
            fontStyle: "bold",
            fillColor: [241, 245, 249],
            textColor: [51, 65, 85],
            halign: "center",
          },
        },
        {
          content: "STATUS",
          styles: {
            fontStyle: "bold",
            fillColor: [241, 245, 249],
            textColor: [51, 65, 85],
            halign: "center",
          },
        },
      ],
      [
        {
          content: "Total Objectives",
          styles: {
            fontStyle: "bold",
            textColor: [51, 65, 85],
          },
        },
        {
          content: `${totals.total || 0}`,
          styles: {
            halign: "center",
            fontStyle: "bold",
            textColor: [29, 78, 216], // Blue
          },
        },
        {
          content: "100%",
          styles: {
            halign: "center",
            fontStyle: "bold",
            textColor: [29, 78, 216], // Blue
          },
        },
        {
          content: "BASELINE",
          styles: {
            fillColor: [219, 234, 254], // Light blue
            textColor: [29, 78, 216], // Blue
            halign: "center",
            fontStyle: "bold",
          },
        },
      ],
      [
        {
          content: "Completed Objectives",
          styles: {
            fontStyle: "bold",
            textColor: [51, 65, 85],
          },
        },
        {
          content: `${totals.stages?.completed || 0}`,
          styles: {
            halign: "center",
            fontStyle: "bold",
            textColor: [16, 185, 129], // Green
          },
        },
        {
          content: `${completionRate}%`,
          styles: {
            halign: "center",
            fontStyle: "bold",
            textColor: [16, 185, 129], // Green
          },
        },
        {
          content:
            Number(completionRate) >= 75
              ? "EXCELLENT"
              : Number(completionRate) >= 50
                ? "GOOD"
                : Number(completionRate) >= 25
                  ? "AVERAGE"
                  : "NEEDS ATTENTION",
          styles: {
            fillColor: [209, 250, 229], // Light green
            textColor: [16, 185, 129], // Green
            halign: "center",
            fontStyle: "bold",
          },
        },
      ],
      [
        {
          content: "In Progress Objectives",
          styles: {
            fontStyle: "bold",
            textColor: [51, 65, 85],
          },
        },
        {
          content: `${totals.stages?.["in progress"] || 0}`,
          styles: {
            halign: "center",
            fontStyle: "bold",
            textColor: [245, 158, 11], // Amber
          },
        },
        {
          content: `${progressRate}%`,
          styles: {
            halign: "center",
            fontStyle: "bold",
            textColor: [245, 158, 11], // Amber
          },
        },
        {
          content: "IN PROGRESS",
          styles: {
            fillColor: [254, 243, 199], // Light amber
            textColor: [245, 158, 11], // Amber
            halign: "center",
            fontStyle: "bold",
          },
        },
      ],
      [
        {
          content: "Pending Objectives",
          styles: {
            fontStyle: "bold",
            textColor: [51, 65, 85],
          },
        },
        {
          content: `${totals.stages?.todo || 0}`,
          styles: {
            halign: "center",
            fontStyle: "bold",
            textColor: [190, 24, 93], // Pink
          },
        },
        {
          content: `${pendingRate}%`,
          styles: {
            halign: "center",
            fontStyle: "bold",
            textColor: [190, 24, 93], // Pink
          },
        },
        {
          content: "PENDING",
          styles: {
            fillColor: [252, 231, 243], // Light pink
            textColor: [190, 24, 93], // Pink
            halign: "center",
            fontStyle: "bold",
          },
        },
      ],
    ]
  
    // Add overdue row if we have overdue data
    if (totals.stages?.overdue !== undefined) {
      metricsTableData.push([
        {
          content: "Overdue Objectives",
          styles: {
            fontStyle: "bold",
            textColor: [51, 65, 85],
          },
        },
        {
          content: `${totals.stages?.overdue || 0}`,
          styles: {
            halign: "center",
            fontStyle: "bold",
            textColor: [220, 38, 38], // Red
          },
        },
        {
          content: `${overdueRate}%`,
          styles: {
            halign: "center",
            fontStyle: "bold",
            textColor: [220, 38, 38], // Red
          },
        },
        {
          content: "OVERDUE",
          styles: {
            fillColor: [254, 226, 226], // Light red
            textColor: [220, 38, 38], // Red
            halign: "center",
            fontStyle: "bold",
          },
        },
      ])
    }
  
    // Generate the metrics table
    doc.autoTable({
      startY: yPos,
      head: [],
      body: metricsTableData,
      theme: "grid",
      styles: {
        fontSize: 10,
        cellPadding: 6,
      },
      columnStyles: {
        0: { cellWidth: 60 },
        1: { cellWidth: 30, halign: "center" },
        2: { cellWidth: 40, halign: "center" },
        3: { cellWidth: 40, halign: "center" },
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
  
    yPos = doc.lastAutoTable.finalY + 15
  
    // // Add completion progress visualization
    // doc.setFontSize(12)
    // doc.setTextColor("#334155")
    // doc.setFont("helvetica", "bold")
    // doc.text("Objectives Completion Progress", margins.left, yPos)
  
    // yPos += 10
  
    // // Add progress bar
    // const barWidth = contentWidth
    // const barHeight = 25
    // const barX = margins.left
    // const barY = yPos
  
    // // Background bar
    // doc.setFillColor("#f1f5f9")
    // doc.roundedRect(barX, barY, barWidth, barHeight, 3, 3, "F")
  
    // // Calculate widths for each segment
    // const completedWidth = (barWidth * Number.parseFloat(completionRate)) / 100
    // const inProgressWidth = (barWidth * Number.parseFloat(progressRate)) / 100
    // const pendingWidth = (barWidth * Number.parseFloat(pendingRate)) / 100
  
    // // Draw segments
    // // Completed segment
    // if (completedWidth > 0) {
    //   doc.setFillColor("#10b981") // Green
    //   doc.roundedRect(barX, barY, completedWidth, barHeight, { tl: 3, bl: 3, tr: 0, br: 0 }, "F")
  
    //   // Add label if segment is wide enough
    //   if (completedWidth > 40) {
    //     doc.setFontSize(10)
    //     doc.setTextColor("#ffffff")
    //     doc.setFont("helvetica", "bold")
    //     doc.text(`${completionRate}%`, barX + completedWidth / 2, barY + barHeight / 2 + 3, { align: "center" })
    //   }
    // }
  
    // // In Progress segment
    // if (inProgressWidth > 0) {
    //   doc.setFillColor("#f59e0b") // Amber
    //   doc.rect(barX + completedWidth, barY, inProgressWidth, barHeight, "F")
  
    //   // Add label if segment is wide enough
    //   if (inProgressWidth > 40) {
    //     doc.setFontSize(10)
    //     doc.setTextColor("#ffffff")
    //     doc.setFont("helvetica", "bold")
    //     doc.text(`${progressRate}%`, barX + completedWidth + inProgressWidth / 2, barY + barHeight / 2 + 3, {
    //       align: "center",
    //     })
    //   }
    // }
  
    // // Pending segment
    // if (pendingWidth > 0) {
    //   doc.setFillColor("#be185d") // Pink
    //   const pendingX = barX + completedWidth + inProgressWidth
    //   const pendingRightRadius = pendingX + pendingWidth >= barX + barWidth - 1
  
    //   if (pendingRightRadius) {
    //     doc.roundedRect(pendingX, barY, pendingWidth, barHeight, { tl: 0, bl: 0, tr: 3, br: 3 }, "F")
    //   } else {
    //     doc.rect(pendingX, barY, pendingWidth, barHeight, "F")
    //   }
  
    //   // Add label if segment is wide enough
    //   if (pendingWidth > 40) {
    //     doc.setFontSize(10)
    //     doc.setTextColor("#ffffff")
    //     doc.setFont("helvetica", "bold")
    //     doc.text(`${pendingRate}%`, pendingX + pendingWidth / 2, barY + barHeight / 2 + 3, { align: "center" })
    //   }
    // }
  
    // // Add legend
    // yPos += barHeight + 10
  
    // // Create legend items
    // const legendItems = [
    //   { label: "Completed", color: "#10b981" },
    //   { label: "In Progress", color: "#f59e0b" },
    //   { label: "Pending", color: "#be185d" },
    // ]
  
    // if (totals.stages?.overdue !== undefined) {
    //   legendItems.push({ label: "Overdue", color: "#dc2626" })
    // }
  
    // // Draw legend
    // const legendItemWidth = contentWidth / legendItems.length
  
    // legendItems.forEach((item, index) => {
    //   const legendX = barX + index * legendItemWidth
  
    //   // Draw color box
    //   doc.setFillColor(item.color)
    //   doc.rect(legendX, yPos, 10, 10, "F")
  
    //   // Draw label
    //   doc.setFontSize(9)
    //   doc.setTextColor("#64748b")
    //   doc.setFont("helvetica", "normal")
    //   doc.text(item.label, legendX + 15, yPos + 7)
    // })
  
    // yPos += 20
  
    // Create a table for objectives breakdown
    const tableData = []
  
    // Add table header
    tableData.push([
      { content: "Category", styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
      { content: "Total", styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
      { content: "Completed", styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
      { content: "In Progress", styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
      { content: "To Do", styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
    ])
  
    // Add table data
    // If we have department data, break it down by department
    if (data.departmentPerformance) {
      Object.entries(data.departmentPerformance).forEach(([department, deptData]) => {
        if (deptData.branch === selectedBranch || !selectedBranch) {
          tableData.push([
            department,
            deptData.total || 0,
            deptData.stages?.completed || 0,
            deptData.stages?.["in progress"] || 0,
            deptData.stages?.todo || 0,
          ])
        }
      })
    } else {
      // If no department data, just add the branch totals
      tableData.push([
        branchName || "All Branches",
        totals.total || 0,
        totals.stages?.completed || 0,
        totals.stages?.["in progress"] || 0,
        totals.stages?.todo || 0,
      ])
    }
  
    // Add totals row
    tableData.push([
      { content: "TOTAL", styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
      { content: totals.total || 0, styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
      { content: totals.stages?.completed || 0, styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
      { content: totals.stages?.["in progress"] || 0, styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
      { content: totals.stages?.todo || 0, styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
    ])
  
    // Generate the table
    // doc.autoTable({
    //   startY: yPos,
    //   head: [],
    //   body: tableData,
    //   theme: "grid",
    //   styles: {
    //     fontSize: 9,
    //     cellPadding: 3,
    //   },
    //   columnStyles: {
    //     0: { cellWidth: 50 },
    //     1: { cellWidth: 30, halign: "center" },
    //     2: { cellWidth: 30, halign: "center" },
    //     3: { cellWidth: 30, halign: "center" },
    //     4: { cellWidth: 30, halign: "center" },
    //   },
    //   margin: { left: margins.left, right: margins.right },
    //   headStyles: {
    //     fillColor: [241, 245, 249],
    //     textColor: [51, 65, 85],
    //     fontStyle: "bold",
    //   },
    //   alternateRowStyles: {
    //     fillColor: [249, 250, 251],
    //   },
    // })
  
    // Return the final Y position
    return doc.lastAutoTable.finalY + 15
  }
  