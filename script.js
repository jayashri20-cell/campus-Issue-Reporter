// ============================================================
// CAMPUS ISSUE REPORTER - FULL SCRIPT.JS
// ============================================================

// ============================================================
// FIREBASE IMPORTS
// ============================================================

import {
    initializeApp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
    getAuth,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
    getFirestore,
    collection,
    addDoc,
    getDocs,
    query,
    where,
    doc,
    updateDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";


// ============================================================
// FIREBASE CONFIG
// ============================================================

const firebaseConfig = {
    apiKey: "AIzaSyCu2CrrwdKyJuSn7Lx2HLyQfzAzUQTvULo",
    authDomain: "campus-issue-reporter-840c3.firebaseapp.com",
    projectId: "campus-issue-reporter-840c3",
    storageBucket: "campus-issue-reporter-840c3.firebasestorage.app",
    messagingSenderId: "334564786374",
    appId: "1:334564786374:web:17e961e88146651ee917c7",
    measurementId: "G-RY50ZF6VPZ"
};


// ============================================================
// INITIALIZE FIREBASE
// ============================================================

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);

const db = getFirestore(app);


// ============================================================
// ADMIN EMAIL
// ============================================================

const ADMIN_EMAIL = "admin@gmail.com";


// ============================================================
// HELPER FUNCTION
// ============================================================

function getElement(id) {
    return document.getElementById(id);
}


// ============================================================
// AUTH READY FUNCTION
// IMPORTANT:
// Wait until Firebase knows whether user is logged in.
// ============================================================

let currentAuthUser = null;

let authReady = false;

let authReadyPromiseResolve;

const authReadyPromise = new Promise(function (resolve) {
    authReadyPromiseResolve = resolve;
});


onAuthStateChanged(auth, function (user) {

    currentAuthUser = user;

    if (!authReady) {
        authReady = true;
        authReadyPromiseResolve(user);
    }

    console.log(
        "Firebase Auth State:",
        user ? user.email : "Not logged in"
    );

    handlePageAuth(user);
});


// ============================================================
// WAIT FOR AUTH
// ============================================================

async function waitForAuth() {

    if (!authReady) {
        await authReadyPromise;
    }

    return currentAuthUser;
}


// ============================================================
// NORMAL STUDENT LOGIN
// ============================================================

window.loginUser = async function () {

    const emailElement = getElement("email");

    const passwordElement = getElement("password");

    const resultElement = getElement("result");


    if (!emailElement || !passwordElement) {
        console.log("Login elements not found.");
        return;
    }


    const email = emailElement.value.trim();

    const password = passwordElement.value;


    if (!email || !password) {

        if (resultElement) {
            resultElement.innerText =
                "Please enter email and password.";
        }

        return;
    }


    try {

        if (resultElement) {
            resultElement.innerText = "Logging in...";
        }


        const userCredential =
            await signInWithEmailAndPassword(
                auth,
                email,
                password
            );


        const user = userCredential.user;


        console.log(
            "Student login successful:",
            user.email
        );


        if (resultElement) {
            resultElement.innerText =
                "Login successful!";
        }


        // Give Firebase a moment to save auth session
        await new Promise(function (resolve) {
            setTimeout(resolve, 300);
        });


        // Admin account
        if (
            user.email &&
            user.email.toLowerCase() ===
            ADMIN_EMAIL.toLowerCase()
        ) {

            window.location.href = "admin.html";

        } else {

            window.location.href = "dashboard.html";
        }


    } catch (error) {

        console.error(
            "Login error:",
            error
        );


        if (resultElement) {

            resultElement.innerText =
                "Login failed: " +
                error.message;
        }
    }
};


// ============================================================
// ADMIN LOGIN
// ============================================================

window.adminLogin = async function () {

    const emailElement =
        getElement("admin-email");

    const passwordElement =
        getElement("admin-password");

    const resultElement =
        getElement("admin-login-result");


    if (!emailElement || !passwordElement) {

        console.log(
            "Admin login elements not found."
        );

        return;
    }


    const email =
        emailElement.value.trim();

    const password =
        passwordElement.value;


    if (!email || !password) {

        if (resultElement) {

            resultElement.innerText =
                "Please enter admin email and password.";
        }

        return;
    }


    try {

        if (resultElement) {
            resultElement.innerText =
                "Logging in...";
        }


        const userCredential =
            await signInWithEmailAndPassword(
                auth,
                email,
                password
            );


        const user =
            userCredential.user;


        console.log(
            "Admin login:",
            user.email
        );


        // Check admin email

        if (
            !user.email ||
            user.email.toLowerCase() !==
            ADMIN_EMAIL.toLowerCase()
        ) {

            await signOut(auth);


            if (resultElement) {

                resultElement.innerText =
                    "This account is not an admin account.";
            }

            return;
        }


        if (resultElement) {

            resultElement.innerText =
                "Admin login successful!";
        }


        // Show admin content

        const loginBox =
            getElement("admin-login");

        const adminContent =
            getElement("admin-content");


        if (loginBox) {
            loginBox.style.display = "none";
        }


        if (adminContent) {
            adminContent.style.display = "block";
        }


        const adminMessage =
            getElement("admin-message");


        if (adminMessage) {

            adminMessage.innerText =
                "Admin access granted.";
        }


        await loadAdminComplaints();


    } catch (error) {

        console.error(
            "Admin login error:",
            error
        );


        if (resultElement) {

            resultElement.innerText =
                "Login failed: " +
                error.message;
        }
    }
};


// ============================================================
// REGISTER STUDENT
// ============================================================

window.registerUser = async function () {

    const emailElement =
        getElement("email");

    const passwordElement =
        getElement("password");

    const resultElement =
        getElement("result");


    if (!emailElement || !passwordElement) {
        return;
    }


    const email =
        emailElement.value.trim();

    const password =
        passwordElement.value;


    if (!email || !password) {

        if (resultElement) {

            resultElement.innerText =
                "Please enter email and password.";
        }

        return;
    }


    if (password.length < 6) {

        if (resultElement) {

            resultElement.innerText =
                "Password must be at least 6 characters.";
        }

        return;
    }


    try {

        if (resultElement) {

            resultElement.innerText =
                "Creating account...";
        }


        await createUserWithEmailAndPassword(
            auth,
            email,
            password
        );


        if (resultElement) {

            resultElement.innerText =
                "Account created successfully!";
        }


        setTimeout(function () {

            window.location.href =
                "dashboard.html";

        }, 700);


    } catch (error) {

        console.error(
            "Registration error:",
            error
        );


        if (resultElement) {

            resultElement.innerText =
                error.message;
        }
    }
};


// ============================================================
// SUBMIT COMPLAINT / ISSUE
// ============================================================

window.submitIssue = async function () {

    const titleElement =
        getElement("title");

    const categoryElement =
        getElement("category");

    const locationElement =
        getElement("location");

    const descriptionElement =
        getElement("description");

    const resultElement =
        getElement("result");


    if (
        !titleElement ||
        !categoryElement ||
        !locationElement ||
        !descriptionElement
    ) {

        console.log(
            "Issue form elements not found."
        );

        return;
    }


    const title =
        titleElement.value.trim();

    const category =
        categoryElement.value;

    const location =
        locationElement.value.trim();

    const description =
        descriptionElement.value.trim();


    // ========================================================
    // VALIDATE FORM
    // ========================================================

    if (
        !title ||
        !category ||
        !location ||
        !description
    ) {

        if (resultElement) {

            resultElement.innerText =
                "Please fill all fields.";
        }

        return;
    }


    // ========================================================
    // WAIT FOR FIREBASE AUTH
    // THIS FIXES "PLEASE LOGIN FIRST"
    // ========================================================

    const user =
        await waitForAuth();


    if (!user) {

        if (resultElement) {

            resultElement.innerText =
                "Please login first.";
        }

        console.log(
            "No logged-in student found."
        );

        return;
    }


    try {

        if (resultElement) {

            resultElement.innerText =
                "Submitting complaint...";
        }


        // ====================================================
        // COMPLAINT DATA
        // ====================================================

        const issueData = {

            title: title,

            category: category,

            location: location,

            description: description,

            email: user.email,

            status: "pending",

            createdAt: serverTimestamp()
        };


        // ====================================================
        // SAVE TO FIRESTORE
        // ====================================================

        const documentReference =
            await addDoc(
                collection(db, "issues"),
                issueData
            );


        console.log(
            "Complaint saved:",
            documentReference.id
        );


        if (resultElement) {

            resultElement.innerText =
                "Issue submitted successfully!";
        }


        // ====================================================
        // CLEAR FORM
        // ====================================================

        titleElement.value = "";

        categoryElement.value = "";

        locationElement.value = "";

        descriptionElement.value = "";


    } catch (error) {

        console.error(
            "Submit issue error:",
            error
        );


        if (resultElement) {

            resultElement.innerText =
                "Error saving complaint: " +
                error.message;
        }
    }
};


// ============================================================
// ADMIN PAGE CHECK
// ============================================================

async function checkAdminPage(user) {

    const adminLogin =
        getElement("admin-login");

    const adminContent =
        getElement("admin-content");


    if (
        !adminLogin &&
        !adminContent
    ) {

        return;
    }


    console.log(
        "Checking admin page..."
    );


    // ========================================================
    // NO USER
    // ========================================================

    if (!user) {

        if (adminLogin) {
            adminLogin.style.display = "block";
        }

        if (adminContent) {
            adminContent.style.display = "none";
        }

        return;
    }


    console.log(
        "Current user:",
        user.email
    );


    // ========================================================
    // ADMIN CHECK
    // ========================================================

    if (
        !user.email ||
        user.email.toLowerCase() !==
        ADMIN_EMAIL.toLowerCase()
    ) {

        console.log(
            "Not an admin."
        );


        if (adminLogin) {
            adminLogin.style.display = "block";
        }


        if (adminContent) {
            adminContent.style.display = "none";
        }


        return;
    }


    // ========================================================
    // ADMIN VERIFIED
    // ========================================================

    console.log(
        "ADMIN VERIFIED"
    );


    if (adminLogin) {
        adminLogin.style.display = "none";
    }


    if (adminContent) {
        adminContent.style.display = "block";
    }


    const adminMessage =
        getElement("admin-message");


    if (adminMessage) {

        adminMessage.innerText =
            "Admin access granted.";
    }


    await loadAdminComplaints();
}


// ============================================================
// LOAD ADMIN COMPLAINTS
// ============================================================

async function loadAdminComplaints() {

    const list =
        getElement("admin-complaint-list");


    if (!list) {

        console.log(
            "Admin complaint list not found."
        );

        return;
    }


    list.innerHTML =
        "<p>Loading complaints...</p>";


    try {

        const snapshot =
            await getDocs(
                collection(db, "issues")
            );


        list.innerHTML = "";


        if (snapshot.empty) {

            list.innerHTML =
                "<p>No complaints found.</p>";

            return;
        }


        snapshot.forEach(
            function (documentSnapshot) {

                const data =
                    documentSnapshot.data();

                const complaintId =
                    documentSnapshot.id;


                const status =
                    data.status ||
                    "pending";


                const card =
                    document.createElement("div");


                card.className =
                    "complaint-card";


                card.innerHTML = `

                    <h3>
                        ${escapeHTML(data.title)}
                    </h3>

                    <p>
                        <strong>Login ID:</strong>
                        ${escapeHTML(data.email)}
                    </p>

                    <p>
                        <strong>Category:</strong>
                        ${escapeHTML(data.category)}
                    </p>

                    <p>
                        <strong>Location:</strong>
                        ${escapeHTML(data.location)}
                    </p>

                    <p>
                        <strong>Description:</strong>
                        ${escapeHTML(data.description)}
                    </p>

                    <p>
                        <strong>Status:</strong>

                        <span id="status-${complaintId}">
                            ${escapeHTML(status)}
                        </span>
                    </p>


                    <div class="status-buttons">

                        <button
                            type="button"
                            onclick="updateStatus(
                                '${complaintId}',
                                'pending'
                            )"
                        >
                            Pending
                        </button>


                        <button
                            type="button"
                            onclick="updateStatus(
                                '${complaintId}',
                                'in progress'
                            )"
                        >
                            In Progress
                        </button>


                        <button
                            type="button"
                            onclick="updateStatus(
                                '${complaintId}',
                                'completed'
                            )"
                        >
                            Completed
                        </button>

                    </div>
                `;


                list.appendChild(card);
            }
        );


    } catch (error) {

        console.error(
            "Loading complaints error:",
            error
        );


        list.innerHTML =
            "<p>Could not load complaints.</p>";
    }
}


// ============================================================
// UPDATE COMPLAINT STATUS
// ============================================================

window.updateStatus = async function (
    complaintId,
    newStatus
) {

    console.log(
        "Updating status:",
        complaintId,
        newStatus
    );


    const user =
        await waitForAuth();


    if (!user) {

        alert(
            "Please login as admin."
        );

        return;
    }


    // ========================================================
    // ADMIN CHECK
    // ========================================================

    if (
        !user.email ||
        user.email.toLowerCase() !==
        ADMIN_EMAIL.toLowerCase()
    ) {

        alert(
            "Admin access required."
        );

        return;
    }


    try {

        const complaintReference =
            doc(
                db,
                "issues",
                complaintId
            );


        // ====================================================
        // UPDATE FIRESTORE
        // ====================================================

        await updateDoc(
            complaintReference,
            {
                status: newStatus
            }
        );


        console.log(
            "Firebase status updated successfully."
        );


        // ====================================================
        // UPDATE PAGE
        // ====================================================

        const statusElement =
            getElement(
                "status-" +
                complaintId
            );


        if (statusElement) {

            statusElement.innerText =
                newStatus;
        }


        alert(
            "Status updated successfully!"
        );


    } catch (error) {

        console.error(
            "Status update error:",
            error
        );


        alert(
            "Status update failed:\n\n" +
            error.message
        );
    }
};


// ============================================================
// LOAD MY COMPLAINTS
// ============================================================

async function loadMyComplaints() {

    const list =
        getElement("complaint-list");


    if (!list) {
        return;
    }


    // ========================================================
    // WAIT FOR AUTH
    // ========================================================

    const user =
        await waitForAuth();


    if (!user) {

        list.innerHTML =
            "<p>Please login first.</p>";

        return;
    }


    list.innerHTML =
        "<p>Loading complaints...</p>";


    try {

        const complaintsQuery =
            query(
                collection(db, "issues"),
                where(
                    "email",
                    "==",
                    user.email
                )
            );


        const snapshot =
            await getDocs(
                complaintsQuery
            );


        list.innerHTML = "";


        if (snapshot.empty) {

            list.innerHTML =
                "<p>No complaints found.</p>";

            return;
        }


        snapshot.forEach(
            function (documentSnapshot) {

                const data =
                    documentSnapshot.data();


                const status =
                    data.status ||
                    "pending";


                const card =
                    document.createElement("div");


                card.className =
                    "complaint-card";


                card.innerHTML = `

                    <h3>
                        ${escapeHTML(data.title)}
                    </h3>

                    <p>
                        <strong>Login ID:</strong>
                        ${escapeHTML(data.email)}
                    </p>

                    <p>
                        <strong>Category:</strong>
                        ${escapeHTML(data.category)}
                    </p>

                    <p>
                        <strong>Location:</strong>
                        ${escapeHTML(data.location)}
                    </p>

                    <p>
                        <strong>Description:</strong>
                        ${escapeHTML(data.description)}
                    </p>

                    <p>
                        <strong>Status:</strong>
                        ${escapeHTML(status)}
                    </p>

                `;


                list.appendChild(card);
            }
        );


    } catch (error) {

        console.error(
            "My complaints error:",
            error
        );


        list.innerHTML =
            "<p>Error loading complaints: " +
            escapeHTML(error.message) +
            "</p>";
    }
}


// ============================================================
// LOGOUT
// ============================================================

window.logout = async function () {

    try {

        await signOut(auth);

        window.location.href =
            "index.html";


    } catch (error) {

        console.error(
            "Logout error:",
            error
        );
    }
};


// ============================================================
// ESCAPE HTML
// ============================================================

function escapeHTML(value) {

    if (
        value === null ||
        value === undefined
    ) {

        return "";
    }


    const div =
        document.createElement("div");


    div.textContent =
        String(value);


    return div.innerHTML;
}


// ============================================================
// HANDLE PAGE AUTH
// ============================================================

async function handlePageAuth(user) {

    // ========================================================
    // ADMIN PAGE
    // ========================================================

    if (
        getElement("admin-content") ||
        getElement("admin-login")
    ) {

        await checkAdminPage(user);
    }


    // ========================================================
    // MY COMPLAINTS PAGE
    // ========================================================

    if (
        getElement("complaint-list")
    ) {

        await loadMyComplaints();
    }


    // ========================================================
    // REPORT PAGE
    // ========================================================

    if (
        getElement("title") &&
        getElement("category") &&
        getElement("location") &&
        getElement("description")
    ) {

        const resultElement =
            getElement("result");


        if (user) {

            console.log(
                "Report page: Student logged in as",
                user.email
            );


            if (resultElement) {

                resultElement.innerText =
                    "";
            }

        } else {

            console.log(
                "Report page: No student logged in."
            );


            if (resultElement) {

                resultElement.innerText =
                    "Please login first.";
            }
        }
    }
}


// ============================================================
// PAGE LOAD MESSAGE
// ============================================================

console.log(
    "Campus Issue Reporter script loaded successfully."
);