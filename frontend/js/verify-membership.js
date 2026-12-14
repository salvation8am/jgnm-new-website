
const API_BASE_URL = "https://jgnm-new-website.onrender.com";

const verificationForm = document.getElementById("verificationForm");
const verificationResult = document.getElementById("verificationResult");
const verifyButton = document.getElementById("verifyButton");
const membershipIdInput = document.getElementById("membershipId");

// Check whether a membership ID was supplied through a QR code
const urlParameters = new URLSearchParams(window.location.search);
const suppliedId = urlParameters.get("id");

if (suppliedId) {
    membershipIdInput.value = suppliedId;
    verifyMembership(suppliedId);
}

verificationForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const membershipId = membershipIdInput.value.trim();

    if (!membershipId) {
        verificationResult.textContent = "Please enter a membership ID.";
        return;
    }

    await verifyMembership(membershipId);
});

async function verifyMembership(membershipId) {
    verifyButton.disabled = true;
    verifyButton.textContent = "Verifying...";
    verificationResult.textContent = "";

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/membership/verify/${encodeURIComponent(membershipId)}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Membership verification failed.");
        }

        const member = data.member;

        verificationResult.className = "verification-success";

        verificationResult.innerHTML = `
            <h3>Membership Record Found</h3>
            <p><strong>Full Name:</strong> ${escapeHTML(member.fullName)}</p>
            <p><strong>Membership ID:</strong> ${escapeHTML(member.membershipId)}</p>
            <p><strong>Account Status:</strong> ${escapeHTML(member.accountStatus)}</p>
            <p><strong>Verification:</strong> Valid JGNM record</p>
        `;

    } catch (error) {
        verificationResult.className = "verification-error";

        const message = document.createElement("p");
        message.textContent = error.message;

        verificationResult.replaceChildren(message);

    } finally {
        verifyButton.disabled = false;
        verifyButton.textContent = "Verify Membership";
    }
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}
