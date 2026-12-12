/* Fills in the current year in the footer. */
const yearNode = document.getElementById("currentYear");
if (yearNode) yearNode.textContent = new Date().getFullYear();
