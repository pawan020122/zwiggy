// // Import the functions you need from the SDKs you need
// import { initializeApp } from "firebase/app";
// import { getAuth } from "firebase/auth";
// // TODO: Add SDKs for Firebase products that you want to use
// // https://firebase.google.com/docs/web/setup#available-libraries

// // Your web app's Firebase configuration
// const firebaseConfig = {
//   apiKey:,
//   authDomain: "vingo-food-delivery.firebaseapp.com",
//   projectId: "vingo-food-delivery",
//   storageBucket: "vingo-food-delivery.firebasestorage.app",
//   messagingSenderId: "693314883513",
//   appId: "1:693314883513:web:4840c943ecf3fb61a33068"
// };


// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to us
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_APIKEY,
  authDomain: "zwiggy-food-delivery-946d5.firebaseapp.com",
  projectId: "zwiggy-food-delivery-946d5",
  storageBucket: "zwiggy-food-delivery-946d5.firebasestorage.app",
  messagingSenderId: "135834605763",
  appId: "1:135834605763:web:db12ec9a44da825173aa76"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth=getAuth(app)
export {app,auth}