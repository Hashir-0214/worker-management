// scripts/seed-users.js

const path = require('path');
const fs = require('fs');

require('dotenv').config({ path: '.env.local' });

const { initializeApp, getApps, getApp } = require("firebase/app");
const { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } = require("firebase/auth");
const { getDatabase, ref, set } = require("firebase/database");

const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID
};

// Check if config is present
if (!firebaseConfig.apiKey || firebaseConfig.apiKey === "undefined" || firebaseConfig.apiKey.includes("Dummy")) {
    console.error("Error: Valid Firebase configuration not found in .env.local.");
    console.error("Please add your real Firebase credentials to .env.local before running this script.");
    process.exit(1);
}

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getDatabase(app);

async function seedUsers() {
    const users = [
        { email: "admin@example.com", password: "password123", role: "admin", name: "Admin User" },
        { email: "worker@example.com", password: "password123", role: "worker", name: "Worker User", dept: "Engineering" }
    ];

    for (const user of users) {
        try {
            console.log(`Creating ${user.role}: ${user.email}...`);
            let credential;
            try {
                // Try to create
                credential = await createUserWithEmailAndPassword(auth, user.email, user.password);
                console.log(`  - User created in Auth.`);
            } catch (e) {
                if (e.code === 'auth/email-already-in-use') {
                    console.log(`  - User already exists, signing in to update DB if needed...`);
                    credential = await signInWithEmailAndPassword(auth, user.email, user.password);
                } else {
                    throw e;
                }
            }

            const uid = credential.user.uid;

            // 1. Set Role in /users/{uid}
            console.log("  - Setting role in DB...");
            await set(ref(db, `users/${uid}`), {
                email: user.email,
                role: user.role,
                workerId: user.role === 'worker' ? uid : null
            });

            // 2. If worker, create/update worker profile in /workers/{uid}
            if (user.role === 'worker') {
                console.log("  - Creating worker profile...");
                await set(ref(db, `workers/${uid}`), {
                    name: user.name,
                    email: user.email,
                    workerId: uid,
                    status: 'active',
                    department: user.dept,
                    totalScore: 0,
                    updatedAt: new Date().toISOString()
                });
            }

            // 3. Sign out to clean up for next iteration (Client SDK limitation)
            await signOut(auth);
            console.log(`> Done! Login with ${user.email} / ${user.password}`);

        } catch (error) {
            console.error(`Failed to process ${user.email}:`, error.message);
        }
    }

    process.exit(0);
}

seedUsers();
