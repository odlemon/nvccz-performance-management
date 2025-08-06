/**
 * Utility functions for report generation
 */

// Format date in a consistent way
export const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }
  
  // Format time in a consistent way
  export const formatTime = (date) => {
    return new Date(date).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    })
  }
  
  // Add a page header to the PDF
  export const addPageHeader = (doc, title, margins, pageWidth) => {
    // Add header background
    doc.setFillColor("#f8fafc")
    doc.rect(0, 0, pageWidth, 15, "F")
  
    // Add title
    doc.setFontSize(10)
    doc.setTextColor("#334155")
    doc.setFont("helvetica", "bold")
    doc.text(title, pageWidth / 2, 10, { align: "center" })
  
    // Add line
    doc.setDrawColor("#e2e8f0")
    doc.setLineWidth(0.5)
    doc.line(margins.left, 15, pageWidth - margins.right, 15)
  }
  
  // Ensure there's enough space for a section, or add a new page
  export const ensureSpace = (doc, currentY, requiredSpace, margins) => {
    const maxY = doc.internal.pageSize.height - margins.bottom
  
    if (currentY + requiredSpace > maxY) {
      doc.addPage()
      addPageHeader(doc, "Report Continued", margins, doc.internal.pageSize.width)
      return margins.top + 15
    }
    return currentY
  }
  
  // Update the addSectionHeader function to be more professional
  export const addSectionHeader = (doc, title, y, margins, contentWidth) => {
    y = ensureSpace(doc, y, 20, margins)
  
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
  
  // Format numbers for display
  export const formatNumber = (num) => {
    if (num === undefined || num === null) return "0"
    if (num >= 1000000) return (num / 1000000).toFixed(1) + "M"
    if (num >= 1000) return (num / 1000).toFixed(1) + "K"
    return num.toString()
  }
  
  // Update the addFooters function to be more professional and consistent
  export const addFooters = (doc, title, margins) => {
    const totalPages = doc.internal.getNumberOfPages()
    const pageWidth = doc.internal.pageSize.width
  
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i)
  
      // Add footer background
      doc.setFillColor("#f8fafc")
      doc.rect(0, doc.internal.pageSize.height - 20, pageWidth, 20, "F")
  
      // Add horizontal line
      doc.setDrawColor("#e2e8f0")
      doc.setLineWidth(0.5)
      doc.line(
        margins.left,
        doc.internal.pageSize.height - 20,
        pageWidth - margins.right,
        doc.internal.pageSize.height - 20,
      )
  
      // Add report title
      doc.setFontSize(8)
      doc.setTextColor("#64748b")
      doc.setFont("helvetica", "normal")
      doc.text(title, pageWidth / 2, doc.internal.pageSize.height - 13, { align: "center" })
  
      // Add page number
      doc.setFontSize(8)
      doc.setTextColor("#64748b")
      doc.setFont("helvetica", "bold")
      doc.text(`Page ${i} of ${totalPages}`, pageWidth / 2, doc.internal.pageSize.height - 8, { align: "center" })
  
      // Add confidentiality notice
      doc.setFontSize(6)
      doc.setTextColor("#94a3b8")
      doc.setFont("helvetica", "italic")
    }
  }
  