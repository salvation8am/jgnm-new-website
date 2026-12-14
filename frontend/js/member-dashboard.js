
const API_BASE_URL = "https://jgnm-new-website.onrender.com";

const token = sessionStorage.getItem("memberToken");

if (!token) {
    window.location.href = "member-login.html";
}

// Safely display text in the membership card
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// Load the authenticated member's information
async function loadMemberDashboard() {
    try {
        const response = await fetch(
            `${API_BASE_URL}/api/membership/me`,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load your profile.");
        }

        const member = data.member;

        // Update stored member information
        sessionStorage.setItem(
            "memberData",
            JSON.stringify(member)
        );

        document.getElementById("memberName").textContent =
    member.firstName;

document.getElementById("fullName").textContent =
    `${member.firstName} ${member.middleName || ""} ${member.lastName}`
        .replace(/\s+/g, " ")
        .trim();

        document.getElementById("membershipId").textContent =
            member.membershipId;

        document.getElementById("memberEmail").textContent =
            member.email;

        document.getElementById("accountStatus").textContent =
            member.accountStatus;

        if (member.photograph) {
    document.getElementById("memberPhoto").src =
        member.photograph;

    document.getElementById("cardPhoto").src =
        member.photograph;
} else {
    document.getElementById("cardPhoto").src =
        "assets/images/movement-activity-1.jpeg";
}

        // Generate membership verification QR code
const qrContainer = document.getElementById("memberQRCode");

qrContainer.innerHTML = "";

const verificationURL =
    new URL(
        `verify-membership.html?id=${encodeURIComponent(member.membershipId)}`,
        window.location.href
    ).href;
    
new QRCode(qrContainer, {
    text: verificationURL,
    width: 75,
    height: 75,
    correctLevel: QRCode.CorrectLevel.H
});

        // Populate the membership card
document.getElementById("cardName").textContent =
    `${member.firstName} ${member.middleName || ""} ${member.lastName}`
        .replace(/\s+/g, " ")
        .trim();
        
document.getElementById("cardMembershipId").textContent =
    member.membershipId;

document.getElementById("cardStatus").textContent =
    member.accountStatus;

    } catch (error) {
        console.error("Dashboard error:", error);

        if (error.message.includes("Invalid") ||
            error.message.includes("Authentication") ||
            error.message.includes("active")) {

            sessionStorage.removeItem("memberToken");
            sessionStorage.removeItem("memberData");

            window.location.href = "member-login.html";
            return;
        }

        alert(error.message);
    }
}

// Logout
// Logout with confirmation
document.getElementById("logoutButton").addEventListener("click", () => {

    const confirmLogout = confirm(
        "Are you sure you want to log out of your JGNM member account?"
    );

    if (!confirmLogout) {
        return;
    }

    sessionStorage.removeItem("memberToken");
    sessionStorage.removeItem("memberData");

    window.location.href = "member-login.html";
});

// Load dashboard information
if (token) {
    loadMemberDashboard();
}


// Download membership card as PDF
document.getElementById("downloadCardButton").addEventListener("click", async () => {
    const card = document.getElementById("membershipCard");
    const button = document.getElementById("downloadCardButton");

    button.disabled = true;
    button.textContent = "Preparing PDF...";

    try {
        const canvas = await html2canvas(card, {
            scale: 3,
            useCORS: true,
            backgroundColor: "#ffffff"
        });

        const imageData = canvas.toDataURL("image/png");

        const { jsPDF } = window.jspdf;

        const pdf = new jsPDF({
            orientation: "landscape",
            unit: "mm",
            format: "a4"
        });

        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();

        const margin = 20;

        const cardWidth = pageWidth - margin * 2;
        const cardHeight = cardWidth * (canvas.height / canvas.width);

        const x = margin;
        const y = (pageHeight - cardHeight) / 2;

        pdf.addImage(
            imageData,
            "PNG",
            x,
            y,
            cardWidth,
            cardHeight
        );

        const membershipId =
            document.getElementById("cardMembershipId").textContent;

        pdf.save(`${membershipId}-Membership-Card.pdf`);

    } catch (error) {
        console.error("PDF download error:", error);
        alert("Unable to download membership card. Please try again.");

    } finally {
        button.disabled = false;
        button.textContent = "Download PDF";
    }
});


// Print membership card
document.getElementById("printCardButton").addEventListener("click", () => {
    const card = document.getElementById("membershipCard");

    const printWindow = window.open("", "_blank");

    if (!printWindow) {
        alert("Please allow pop-ups to print your membership card.");
        return;
    }

    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>JGNM Membership Card</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    padding: 20px;
                }

                .membership-card {
                    width: 600px;
                    max-width: 100%;
                    margin: 30px auto;
                    background: white;
                    border: 2px solid #123b75;
                    border-radius: 12px;
                    overflow: hidden;
                }

                .card-header {
                    display: flex;
                    align-items: center;
                    gap: 15px;
                    padding: 20px;
                    background: #123b75;
                    color: white;
                    border-bottom: 5px solid #f28c28;
                }

                .card-header img {
                    width: 75px;
                    height: 75px;
                    object-fit: contain;
                    background: white;
                    border-radius: 50%;
                }

                .card-header h3 {
                    font-size: 18px;
                }

                .card-header p {
                    font-size: 12px;
                }

                .card-header strong {
                    color: #f28c28;
                    font-size: 12px;
                }

                .card-body {
                    display: flex;
                    align-items: center;
                    gap: 20px;
                    padding: 25px 20px;
                }

                #cardPhoto {
                    width: 110px;
                    height: 125px;
                    object-fit: cover;
                    border: 3px solid #f28c28;
                    border-radius: 8px;
                }

                .card-details {
                    flex: 1;
                }

                .card-details p {
                    margin: 12px 0;
                    font-size: 13px;
                }

                .card-details strong {
                    color: #123b75;
                }

                #memberQRCode {
                    width: 75px;
                    height: 75px;
                }

                #memberQRCode img {
                    width: 100%;
                    height: 100%;
                }

                .card-footer {
                    padding: 12px;
                    background: #123b75;
                    color: white;
                    text-align: center;
                    font-size: 10px;
                    border-top: 4px solid #f28c28;
                }

                @media print {
                    body {
                        padding: 0;
                    }

                    .membership-card {
                        margin: 0 auto;
                        print-color-adjust: exact;
                        -webkit-print-color-adjust: exact;
                    }
                }
            </style>
        </head>
        <body>
            ${card.outerHTML}
        </body>
        </html>
    `);

    printWindow.document.close();

    const images = Array.from(printWindow.document.images);

    Promise.all(
        images.map(image => {
            if (image.complete) return Promise.resolve();

            return new Promise(resolve => {
                image.onload = resolve;
                image.onerror = resolve;
            });
        })
    ).then(() => {
        printWindow.focus();
        printWindow.print();
    });
});

