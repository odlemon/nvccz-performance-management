import html2canvas from "html2canvas"

/**
 * Captures an HTML element as a canvas
 * @param {HTMLElement} element - The element to capture
 * @param {Object} options - Options for html2canvas
 * @returns {Promise<HTMLCanvasElement>} - The canvas element
 */
export const captureElementAsCanvas = async (element, options = {}) => {
  if (!element) {
    throw new Error("Element not found")
  }

  const defaultOptions = {
    scale: 2,
    useCORS: true,
    allowTaint: true,
    backgroundColor: "#ffffff",
    logging: false,
  }

  return await html2canvas(element, { ...defaultOptions, ...options })
}

/**
 * Captures an HTML element and returns it as a data URL
 * @param {HTMLElement} element - The element to capture
 * @param {string} format - The image format (png, jpeg)
 * @param {number} quality - The image quality (0-1) for jpeg
 * @returns {Promise<string>} - The data URL
 */
export const captureElementAsDataUrl = async (element, format = "png", quality = 0.95) => {
  const canvas = await captureElementAsCanvas(element)
  return format === "jpeg" ? canvas.toDataURL("image/jpeg", quality) : canvas.toDataURL("image/png")
}

/**
 * Captures an HTML element and adds it to a PDF document
 * @param {jsPDF} doc - The jsPDF document
 * @param {HTMLElement} element - The element to capture
 * @param {number} x - The x position
 * @param {number} y - The y position
 * @param {number} width - The width (if null, will use proportional width based on height)
 * @param {number} height - The height (if null, will use proportional height based on width)
 * @returns {Promise<number>} - The y position after adding the image
 */
export const captureElementToPdf = async (doc, element, x, y, width = null, height = null) => {
  if (!element) return y

  try {
    const canvas = await captureElementAsCanvas(element)
    const imgData = canvas.toDataURL("image/png")

    // Calculate dimensions while maintaining aspect ratio
    const aspectRatio = canvas.width / canvas.height

    if (width === null && height === null) {
      // Default width if neither is specified
      width = 190
      height = width / aspectRatio
    } else if (width === null) {
      // Calculate width based on height
      width = height * aspectRatio
    } else if (height === null) {
      // Calculate height based on width
      height = width / aspectRatio
    }

    // Add image to PDF
    doc.addImage(imgData, "PNG", x, y, width, height)

    // Return the Y position after the image
    return y + height
  } catch (error) {
    console.error("Error capturing element:", error)
    return y
  }
}
