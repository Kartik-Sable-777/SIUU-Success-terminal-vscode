# ⚽ Siuuuuu Success

> Celebrate every successful terminal command with a SIUUUU! 🔊⚽

**Siuuuuu Success** is a VS Code extension that automatically plays a custom
SIUUUU sound whenever a terminal command completes successfully.

No sound is played when a command fails.

---

## ✨ Features

- 🔊 Automatic SIUUUU sound on successful commands
- ✅ Detects terminal command exit codes
- ❌ No sound when commands fail
- 🧪 Test the sound manually
- 🔇 Enable or disable the sound
- ⏱️ Configurable cooldown between sounds
- ⚙️ Configurable extension settings
- 📦 Lightweight and easy to use

---

## 🎬 How It Works

```text
Terminal command
       │
       ▼
Command finishes
       │
       ▼
Check exit code
       │
   ┌───┴────┐
   │        │
  0       Non-zero
   │        │
   ▼        ▼
 🔊 SIUUUU   🔇 Silent