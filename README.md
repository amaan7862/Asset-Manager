# Expense Splitter

A simple mobile app built with React Native (Expo) that helps groups of people split expenses fairly and track who owes whom.

---

## What It Does

- Create groups (e.g. "Goa Trip", "Roommates")
- Add members to each group
- Log expenses and who paid for them
- Automatically splits costs equally among all members
- Shows a clear balance summary — who owes whom and how much

---

## Screens

| Screen | Description |
|---|---|
| Home | Lists all your groups |
| Create Group | Name your group and add members |
| Group Detail | See all expenses for a group |
| Add Expense | Enter amount, description, and who paid |
| Balances | See a breakdown of who owes whom |

---

## Tech Stack

- **React Native** with **Expo** — cross-platform mobile app (iOS, Android, Web)
- **Expo Router** — file-based navigation (like Next.js but for mobile)
- **React Context + AsyncStorage** — stores data locally on the device, no backend needed
- **TypeScript** — for type safety throughout the codebase

---

## Project Structure

```
artifacts/expense-splitter/
│
├── app/                        # All screens (pages)
│   ├── index.tsx               # Home screen — shows all groups
│   ├── create-group.tsx        # Screen to create a new group
│   └── group/
│       ├── [id].tsx            # Group detail — lists expenses
│       ├── [id]/add-expense.tsx  # Add a new expense
│       └── [id]/balances.tsx   # View who owes whom
│
├── components/                 # Reusable UI components
│   ├── GroupCard.tsx           # Card shown on the home screen
│   ├── ExpenseItem.tsx         # Single expense row
│   └── EmptyState.tsx          # Shown when a list is empty
│
├── context/
│   └── GroupsContext.tsx       # App state + balance calculation logic
│
├── constants/
│   └── colors.ts               # Color palette / design tokens
│
└── app.json                    # Expo configuration
```

---

## How to Run Locally

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later)
- [pnpm](https://pnpm.io/) — `npm install -g pnpm`
- [Expo Go](https://expo.dev/client) app on your phone (for testing on device)

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
cd YOUR_REPO_NAME

# 2. Install dependencies
pnpm install

# 3. Start the Expo development server
pnpm --filter @workspace/expense-splitter run dev
```

Then scan the QR code in your terminal with the **Expo Go** app on your phone, or press `w` to open in the browser.

---

## How the Balance Calculation Works

1. Every expense is split **equally** among all group members
2. The app tracks how much each person **paid** vs how much they **owe**
3. The difference gives a **net balance** per person:
   - Positive = they are owed money (shown in green)
   - Negative = they owe money (shown in red)

**Example:**

- 4 people on a trip
- Alice pays ₹1000 for dinner
- Each person's share = ₹1000 ÷ 4 = **₹250**
- Result: Bob, Carol, and Dave each **owe Alice ₹250**

---

## Data Storage

All data is saved locally on the device using **AsyncStorage**. There is no server or database — everything lives on your phone/browser. Data persists between app restarts.

---

## Future Improvements (Version 2 Ideas)

- Unequal splits (split by percentage or custom amounts)
- Debt simplification (fewer transactions to settle up)
- Export to PDF or share via WhatsApp
- Cloud sync so groups can be shared between devices
- Currency selection
