
document.addEventListener("DOMContentLoaded", function () {

    // ==================================
    // 1. USER REGISTRATION
    // ==================================

    const registerForm = document.getElementById("register-form");
    const registerMessage = document.getElementById("register-message");

    registerForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const name = document.getElementById("register-name").value;
        const email = document.getElementById("register-email").value;
        const password = document.getElementById("register-password").value;

        try {

            const response = await fetch("http://localhost:3001/api/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: name,
                    email: email,
                    password: password
                })
            });

            const data = await response.json();

            if (response.ok) {

                registerMessage.style.color = "green";
                registerMessage.textContent = data.message;

                registerForm.reset();

            } else {

                registerMessage.style.color = "red";
                registerMessage.textContent = data.message;

            }

        } catch (error) {

            registerMessage.style.color = "red";
            registerMessage.textContent = "Server connection failed.";

            console.log(error);

        }

    });


    // ==================================
    // 2. USER LOGIN
    // ==================================

    const loginForm = document.getElementById("login-form");
    const loginMessage = document.getElementById("login-message");

    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const email = document.getElementById("login-email").value;
        const password = document.getElementById("login-password").value;

        try {

            const response = await fetch("http://localhost:3001/api/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            });

            const data = await response.json();

            if (response.ok) {

                // Save login information
                localStorage.setItem("shopZoneToken", data.token);

                localStorage.setItem(
                    "shopZoneUser",
                    JSON.stringify(data.user)
                );

                loginMessage.style.color = "green";
                loginMessage.textContent = "Login successful!";

                // Go to home page
                setTimeout(function () {
                    window.location.href = "index.html";
                }, 1000);

            } else {

                loginMessage.style.color = "red";
                loginMessage.textContent = data.message;

            }

        } catch (error) {

            loginMessage.style.color = "red";
            loginMessage.textContent = "Server connection failed.";

            console.log(error);

        }

    });

});
