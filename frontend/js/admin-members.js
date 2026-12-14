
const API_BASE_URL = "https://jgnm-new-website.onrender.com";

const adminToken = sessionStorage.getItem("adminToken");

const tableBody = document.getElementById("membersTableBody");
const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");
const loadAllButton = document.getElementById("loadAllButton");
const message = document.getElementById("message");

if (!adminToken) {
    window.location.replace("admin-login.html");
}

// Load individual members
async function loadMembers(search = "") {
    tableBody.innerHTML = `
        <tr>
            <td colspan="6">Loading members...</td>
        </tr>
    `;

    message.textContent = "";

    try {
        const url = new URL(`${API_BASE_URL}/api/admin/members`);

        if (search) {
            url.searchParams.set("search", search);
        }

        const response = await fetch(url, {
            headers: {
                "Authorization": `Bearer ${adminToken}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load members.");
        }

        tableBody.innerHTML = "";

        if (data.members.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6">No members found.</td>
                </tr>
            `;
            return;
        }

        data.members.forEach(member => {
            const row = document.createElement("tr");

            const fullName = [
                member.firstName,
                member.middleName,
                member.lastName
            ].filter(Boolean).join(" ");

            const values = [
                member.membershipId,
                fullName,
                member.email,
                member.phone,
                member.accountStatus
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value || "Not provided";
                row.appendChild(cell);
            });

         const actionCell = document.createElement("td");

// View Details button
const detailsButton = document.createElement("button");

detailsButton.textContent = "View Details";
detailsButton.style.padding = "8px 12px";
detailsButton.style.marginRight = "5px";
detailsButton.style.border = "none";
detailsButton.style.borderRadius = "5px";
detailsButton.style.cursor = "pointer";
detailsButton.style.background = "#123b75";
detailsButton.style.color = "white";

detailsButton.addEventListener("click", () => {
    window.location.href =
        `admin-member-details.html?id=${encodeURIComponent(member._id)}`;
});

actionCell.appendChild(detailsButton);

const statusButton = document.createElement("button");

            statusButton.textContent =
                member.accountStatus === "active"
                    ? "Suspend"
                    : "Reactivate";

            statusButton.style.padding = "8px 12px";
            statusButton.style.border = "none";
            statusButton.style.borderRadius = "5px";
            statusButton.style.cursor = "pointer";

            statusButton.style.background =
                member.accountStatus === "active"
                    ? "#c0392b"
                    : "#218838";

            statusButton.style.color = "white";

            statusButton.addEventListener("click", () => {
                updateMemberStatus(
                    member._id,
                    member.accountStatus === "active"
                        ? "suspended"
                        : "active"
                );
            });

            actionCell.appendChild(statusButton);
            row.appendChild(actionCell);

            tableBody.appendChild(row);
        });

        message.textContent =
            `${data.count} member record(s) displayed.`;

        message.style.color = "green";

    } catch (error) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6">Unable to load members.</td>
            </tr>
        `;

        message.textContent = error.message;
        message.style.color = "red";
    }
}

// Suspend or reactivate a member
async function updateMemberStatus(memberId, accountStatus) {
    const action = accountStatus === "suspended"
        ? "suspend"
        : "reactivate";

    const confirmed = confirm(
        `Are you sure you want to ${action} this member account?`
    );

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/admin/members/${encodeURIComponent(memberId)}/status`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${adminToken}`
                },
                body: JSON.stringify({
                    accountStatus
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Status update failed.");
        }

        alert(data.message);

        loadMembers(searchInput.value.trim());

    } catch (error) {
        alert(error.message);
    }
}

// Search members
searchButton.addEventListener("click", () => {
    loadMembers(searchInput.value.trim());
});

searchInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        loadMembers(searchInput.value.trim());
    }
});

// Show all members
loadAllButton.addEventListener("click", () => {
    searchInput.value = "";
    loadMembers();
});

// Initial load
loadMembers();
