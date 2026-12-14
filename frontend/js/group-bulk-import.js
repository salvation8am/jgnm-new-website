
const API_BASE_URL = "https://jgnm-new-website.onrender.com";

const groupToken = sessionStorage.getItem("groupToken");

const bulkImportForm = document.getElementById("bulkImportForm");
const spreadsheetFile = document.getElementById("spreadsheetFile");
const importButton = document.getElementById("importButton");
const importMessage = document.getElementById("importMessage");
const importResults = document.getElementById("importResults");

if (!groupToken) {
    window.location.href = "group-login.html";
}

// Handle spreadsheet upload
bulkImportForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const file = spreadsheetFile.files[0];

    if (!file) {
        importMessage.textContent = "Please select a spreadsheet.";
        importMessage.style.color = "red";
        return;
    }

    const allowedExtensions = [".csv", ".xlsx"];

    const fileExtension = file.name
        .toLowerCase()
        .slice(file.name.lastIndexOf("."));

    if (!allowedExtensions.includes(fileExtension)) {
        importMessage.textContent =
            "Only CSV and XLSX files are allowed.";
        importMessage.style.color = "red";
        return;
    }

    if (file.size > 2 * 1024 * 1024) {
        importMessage.textContent =
            "File size must not exceed 2 MB.";
        importMessage.style.color = "red";
        return;
    }

    const formData = new FormData();
    formData.append("file", file);

    importButton.disabled = true;
    importButton.textContent = "Importing Members...";
    importMessage.textContent = "Please wait while we process your spreadsheet.";
    importMessage.style.color = "#073b80";

    importResults.hidden = true;

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/group-members/import`,
            {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${groupToken}`
                },
                body: formData
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Unable to import members."
            );
        }

        const results = data.results;

        document.getElementById("totalRows").textContent =
            results.totalRows;

        document.getElementById("addedCount").textContent =
            results.addedCount;

        document.getElementById("skippedCount").textContent =
            results.skippedExistingCount;

        document.getElementById("invalidCount").textContent =
            results.invalidCount;

        document.getElementById("duplicateCount").textContent =
            results.duplicateInFileCount;

        document.getElementById("failedCount").textContent =
            results.failedCount;

        displayIds(
            "invalidIdsSection",
            "invalidIdsList",
            results.invalidIds
        );

        displayIds(
            "failedIdsSection",
            "failedIdsList",
            results.failedIds
        );

        importResults.hidden = false;

        importMessage.textContent = data.message;
        importMessage.style.color = "green";

        bulkImportForm.reset();

    } catch (error) {
        importMessage.textContent = error.message;
        importMessage.style.color = "red";

    } finally {
        importButton.disabled = false;
        importButton.textContent = "Upload and Import Members";
    }
});

// Safely display invalid or failed membership IDs
function displayIds(sectionId, listId, ids) {
    const section = document.getElementById(sectionId);
    const list = document.getElementById(listId);

    list.replaceChildren();

    if (!ids || ids.length === 0) {
        section.hidden = true;
        return;
    }

    ids.forEach(id => {
        const item = document.createElement("li");
        item.textContent = id;
        list.appendChild(item);
    });

    section.hidden = false;
}
