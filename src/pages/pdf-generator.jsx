import html2canvas from "html2canvas"
import jsPDF from "jspdf"
import "jspdf-autotable"

export const downloadPDF = async (data, selectedBranch) => {
  const doc = new jsPDF()

  const elementsToCapture = [document.querySelector("#revenue-metrics"), document.querySelector("#chart-container")]

  const addText = (text, x, y, options = {}) => {
    doc.setFontSize(options.fontSize || 12)
    doc.setTextColor(options.color || "black")
    doc.text(text, x, y)
  }

  const addRoundedRectangle = (x, y, width, height, radius, options = {}) => {
    const { color = "white", borderColor = "black", borderWidth = 1 } = options
    doc.setFillColor(color)
    doc.setDrawColor(borderColor)
    doc.setLineWidth(borderWidth)
    doc.roundedRect(x, y, width, height, radius, radius, "F")
    doc.roundedRect(x, y, width, height, radius, radius, "S")
  }

  const captureElement = async (element, xOffset = 10, yOffset = 30) => {
    if (element) {
      const canvas = await html2canvas(element, { scale: 2 })
      const imgData = canvas.toDataURL("image/png")
      doc.addImage(imgData, "PNG", xOffset, yOffset, 190, (canvas.height * 190) / canvas.width)
      return yOffset + (canvas.height * 190) / canvas.width
    }
    return yOffset
  }

  const formatDate = (date) => {
    const options = { day: "numeric", month: "long", year: "numeric" }
    return date.toLocaleDateString("en-US", options)
  }

  if (data) {
    const reportDate = formatDate(new Date())
    const userNameElement = document.getElementById("name")
    const printedBy = `Printed By: ${userNameElement ? userNameElement.textContent : "user.name"}`

    doc.setFontSize(12)
    doc.setTextColor("black")
    doc.text(`Report As Of: ${reportDate}`, 145, 20)
    doc.text(printedBy, 145, 30)

    // Add report title
    doc.setFontSize(24)
    doc.setTextColor("black")
    doc.text("iHR Report", 10, 50)

    doc.setFontSize(16)
    doc.setTextColor("black")
    doc.text("Branch Overview", 10, 70)

    // Calculate totals based on selected branch
    const totals = data.tasks?.byBranch[selectedBranch] || {}
    const stats = [
      { label: "TOTAL OBJECTIVES", total: totals.total || 0, bg: "#1d4ed8" },
      { label: "COMPLETED OBJECTIVES", total: totals.stages?.completed || 0, bg: "#0f766e" },
      { label: "OBJECTIVES IN PROGRESS", total: totals.stages?.["in progress"] || 0, bg: "#f59e0b" },
      { label: "TO DOS", total: totals.stages?.todo || 0, bg: "#be185d" },
    ]

    let yOffset = 80
    stats.forEach((stat) => {
      addRoundedRectangle(10, yOffset, 190, 20, 5, { color: stat.bg, borderColor: "white", borderWidth: 1 })
      addText(stat.label, 15, yOffset + 10, { color: "white" })
      addText(`${stat.total}`, 170, yOffset + 10, { color: "white" })
      yOffset += 30
    })

    const depPerformanceElement = document.querySelector("#dep-performance")
    yOffset = await captureElement(depPerformanceElement, 10, yOffset + 10)

    doc.addPage()
    doc.setFontSize(16)
    doc.setTextColor("black")
    doc.text("Revenue Metrics and Branch Performance", 10, 20)

    const revenueMetricsElement = document.querySelector("#revenue-metrics")
    const currentYOffset = await captureElement(revenueMetricsElement, 10, 30)

    const chartContainerElement = document.querySelector("#chart-container")
    await captureElement(chartContainerElement, 10, currentYOffset + 10)

    doc.save("dashboard-report.pdf")
  }
}

