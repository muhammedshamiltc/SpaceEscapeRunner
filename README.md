🚀 Space Escape Runner

A 2D space-dodging arcade game built with React Native and Expo. Pilot your spaceship, dodge falling asteroids, and chase your all-time high score — all rendered with pure React Native views (no images, no game engine).

🎮 Features


Real-time game loop — asteroids fall continuously using a setInterval-driven render loop
Collision detection — AABB (Axis-Aligned Bounding Box) logic detects when an asteroid hits the ship
Horizontal movement controls — on-screen buttons move the spaceship left/right with screen-boundary clamping
Persistent high scores — saved locally on-device using AsyncStorage, so your best score survives app restarts
Restart / replay flow — full state reset lets you play again instantly after Game Over
Custom UI, no images — spaceship and asteroid are built entirely from styled View components
Smooth animations — animated ship movement and a pulsing score card using the Animated API
Gradient background — polished modern look via expo-linear-gradient


🛠️ Tech Stack


React Native
Expo (Expo Router)
expo-linear-gradient
@react-native-async-storage/async-storage
TypeScript


📦 Getting Started

Prerequisites


Node.js (LTS recommended)
Expo Go app installed on your phone (for quick testing)


Installation

bashgit clone https://github.com/muhammedshamiltc/SpaceEscapeRunner.git
cd SpaceEscapeRunner
npm install

Running the app

bashnpx expo start

Scan the QR code shown in your terminal using the Expo Go app on your phone (make sure your phone and computer are on the same Wi-Fi network).

🏗️ Building for Android

This project uses EAS Build for generating standalone binaries.

bash# Install EAS CLI
npm install -g eas-cli

# Log in to your Expo account
eas login

# Generate an installable APK
eas build --platform android --profile preview

# Generate a Play Store-ready AAB
eas build --platform android --profile production

📸 Screenshots / Demo

<img width="827" height="1599" alt="image" src="https://github.com/user-attachments/assets/b738b357-348b-4756-ac41-6a7c0853369a" />
<img width="824" height="1600" alt="image" src="https://github.com/user-attachments/assets/95d22956-b14a-48a8-9163-8b37f7f9df64" />





📝 How to Play


Tap Start Game.
Use the ◀ and ▶ buttons to move your spaceship left and right.
Dodge falling asteroids — each one that reaches the bottom safely increases your score.
Colliding with an asteroid ends the game and shows your final score.
Beat your high score to save a new personal best.


📄 License

This project is open source and available for personal or educational use.
