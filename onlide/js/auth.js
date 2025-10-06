
//import { getAuth, signInWithEmailAndPassword, signInAnonymously, createUserWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-auth.js";
//import { app, auth } from "../firebase-config.js";

// Handle admin login
const loginForm = document.getElementById('login-form');
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = loginForm['email'].value;
    const password = loginForm['password'].value;
    login(email, password);

});

// Handle admin registration
const registerForm = document.getElementById('register-form');
registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = registerForm['email'].value;
    const password = registerForm['password'].value;
    register(email, password);
});

document.getElementById('Subscribe').addEventListener('submit', async (event) => {
    event.preventDefault();
    const email = document.getElementById('email-Id').value;
     if(email){
        //check if email is already linked to firebase account
        auth().fetchSignInMethodsForEmail(email)
        .then(signInMethods =>{
            if(signInMethods > 0){
                //email is already registered- auto login the user
            }else{
                //New subscriber - Link anonymous account to the email
                subscriber(email);
            }
        }).catch((error) => {
            alert(`error auto-signing in: ${error}`);
        });
     }else{
        alert('Please enter a valid email to subcribe');
     }   


});

//For new subscribers: linking their anonymous account to their subcribed email
function subscriber(email){  
    const user = auth().currentUser;
    const credential = auth.EmailAuthProvider.credential(email, window.location.href);
    user.linkWithCredential(credential).then(userCredential =>{
        const user = userCredential.user;
        setCookie('user_uid', user.uid, 365);
        storeData('user', {id: user.uid});
        //sync data to firestore
        syncUserDataToFirestore(user.uid);
    }).catch((error) => {
        alert(`error subscibing user: ${error}`);
    });
}



function autoLogin(){
    getAllData('user').then(userData =>{
        if(userData){
            //auto login
            auth().fetchSignInMethodsForEmail(userData.id)
            .then(signInMethods =>{
                if(signInMethods > 0){
                    auth().signInWithEmailAndPassword(userData.id, 'securePassword')
                    .then((userCredential) => {
                        const user = userCredential.user;
                        setCookie('user_uid', user.uid, 365);
                        storeData('user', {id: user.uid});
                        //sync data to firestore
                        syncUserDataToFirestore(user.uid);
                        displayData(user.uid);
                    })
                    .catch((error) => {
                        alert(`Login failed: ${error.message}`);
                    });
                }
            }).catch((error) => {
                alert(`error auto-signing in: ${error}`);
            });
        }else{
            //check cookies
            const uidFromCookie = getCookie('user_uid');
            if(uidFromCookie){
                //auto login
                auth().fetchSignInMethodsForEmail(uidFromCookie)
                .then(signInMethods =>{
                    if(signInMethods > 0){
                        auth().signInWithEmailAndPassword(uidFromCookie, 'securePassword')
                        .then((userCredential) => {
                            const user = userCredential.user;
                            setCookie('user_uid', user.uid, 365);
                            storeData('user', {id: user.uid});
                            //sync data to firestore
                            syncUserDataToFirestore(user.uid);
                            displayData(user.uid);
                        })
                        .catch((error) => {
                            alert(`Login failed: ${error.message}`);
                        });
                    }
                }).catch((error) => {
                    alert(`error auto-signing in: ${error}`);
                });
            }else{
                //try silent google if else go for anonymous sign in
                silentGoogleLogin();
            }
        }
    });
}

function silentGoogleLogin(){
    //use firebase to check if the user has already signed with google
    signInWithRedirect(auth, googleProvider).then(result =>{
        if(result.user){
            const user = result.user;
            setCookie('user_uid', user.uid, 365);
            storeData('user', {id: user.uid});
            //sync data to firestore
            syncUserDataToFirestore(user.uid);
        }else{

        }

    }).catch((error) => {
        alert(`error getting redirect result from google account: ${error}`);
    });
}

function setCookie(name, value, days){
    const date = new Date();
    date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
    document.cookie = `${name}=${value}; expires=${date.toUTCString()}; path=/`
}

function getCookie(name){
    const match = document.cookie.match(new RegExp('^(^)' + name + '=([^;]+)'));
    if(match) return match[2];
    return null;
}

// Firebase imports (adjust URLs as needed)
import { getAuth, signInAnonymously, signInWithEmailAndPassword, createUserWithEmailAndPassword, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signInWithRedirect } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-auth.js";
//import { openIndexedDB, loadUserData, syncDataToFirebase } from "./main.js"; // Import IndexedDB functions


// Google provider for social login
const googleProvider = new GoogleAuthProvider();

// Register function
async function register(email, password) {
    try {
        await createUserWithEmailAndPassword(auth, email, password);
        console.log("Registered and logged in!");
    } catch (error) {
        console.error("Registration failed: ", error.message);
    }
}

// Login function (email/password)
async function login(email, password) {
    try {
        await signInWithEmailAndPassword(auth, email, password);
        console.log("Logged in!");
    } catch (error) {
        console.error("Login failed: ", error.message);
    }
}

// Google login
async function googleLogin() {
    try {
        await signInWithPopup(auth, googleProvider);
        console.log("Google login successful!");
    } catch (error) {
        console.error("Google login failed: ", error.message);
    }
}

// Anonymous login
async function anonymousSignIn() {
    try {
        await signInAnonymously(auth);       
    } catch (error) {
        console.error("Anonymous sign-in failed: ", error.message);
    }
}

if(navigator.online){
    onAuthStateChanged(auth, async (user) => {
        if (user) {
            if (user.isAnonymous) {
                console.log("Guest browsing as anonymous user.");
                const anonymousId = generateRandomString(10);
                localStorage.setItem('userId',anonymousId);
            } else {
                console.log("Logged in as:", user.email);
                    // Check if user is an admin or a regular user by checking their role
                if (user.email && user.email === "admin@example.com") { // Placeholder email check
                    localStorage.setItem('loggedInAdminId',user.email);
                    localStorage.setItem('loggedInUserId',user.email);
                    if (confirm('Directing you straight to admin panel...')) {
                        window.location.href = "admin.html"; // Redirect to admin page if admin
                    }
                    window.location.href = "index.html"; // Redirect to admin page if admin
                }else{
                    localStorage.setItem('loggedInUserId',user.email);
                }                 
            }
        } else {
            console.log("Not logged in.");
        }
    });
}


//export { register, login, googleLogin, anonymousSignIn };