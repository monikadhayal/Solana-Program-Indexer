# Solana Program Indexer — Bounty Implementation Plan

## 🎯 Goal

Build a **production-quality Solana program indexer** that:
- Accepts any Anchor IDL (as file or on-chain address)
- Fetches & decodes transactions from Solana RPC
- Stores decoded instructions in a database
- Exposes a REST API to query the data
- Runs everything via Docker Compose in one command

---

## 🧩 What Are We Building? (Simple Explanation)

We are building a **Backend Service (Daemon) + a REST API**. 

Think of it as a background engine that constantly runs on your computer or server.
1. You give it a configuration file (`.env`) with your Helius RPC URL and the path to your IDL.
2. You run `docker compose up`.
3. In the background, it acts as an **Indexer**: it constantly connects to Helius, downloads raw blockchain transactions, decodes them, and saves them to a PostgreSQL database.
4. It also acts as an **API Server**: it opens a local port (e.g., `http://localhost:3000`). While the indexer is running and saving data, you can open a web browser or use Postman to go to `http://localhost:3000/api/transactions` and see all the beautifully decoded data in JSON format.

### The 6 Components We Are Building:

| # | Component | What It Does | Analogy |
|---|-----------|------|---------|
| 1 | **IDL Loader** | Reads the program blueprint (IDL) | Like loading a dictionary to translate messages |
| 2 | **Transaction Fetcher** | Downloads raw transactions from Solana (via Helius) | Like downloading emails from a server |
| 3 | **Instruction Decoder** | Uses Anchor to decode raw transactions | Like using the dictionary to read the messages |
| 4 | **Database Layer** | Stores decoded transactions (PostgreSQL) | Filing cabinet for all decoded data |
| 5 | **REST API** | Lets you query the stored data | A search window into the filing cabinet |
| 6 | **Docker Compose** | Runs everything with one command | One-click launch of the whole system |

---

## 🛠️ Tech Stack Decision

**Language:** TypeScript (Node.js)
- Excellent Solana ecosystem support (`@solana/web3.js`, `@coral-xyz/anchor`).

**Database:** PostgreSQL
- Industry standard, incredibly robust for production. This will impress the judges much more than SQLite. 

**Framework:** Express.js (for REST API)
- Lightweight, simple, widely known.

**ORM:** Prisma
- Type-safe database access, auto-generates migrations, beginner-friendly.

**Key Libraries:**
```
@solana/web3.js     — Connect to Solana RPC, fetch transactions
@coral-xyz/anchor   — Decode instructions using IDL
prisma              — Database ORM
express             — REST API server
dotenv              — Environment variables
```

---

## 🐋 How to Install Docker Desktop (Windows)

Since we are doing this the "best way from the start", you need Docker. Docker allows us to run a PostgreSQL database locally without actually installing database software directly onto your Windows machine. It runs it inside an isolated container.

**Steps to install:**
1. Go to [https://docs.docker.com/desktop/install/windows/](https://docs.docker.com/desktop/install/windows/)
2. Click **"Docker Desktop for Windows"** to download the `.exe` installer.
3. Run the installer. When prompted, ensure you select **"Use WSL 2 instead of Hyper-V"** (this is usually checked by default and provides the best performance).
4. Follow the installation wizard to completion. It may require you to restart your computer.
5. After restarting, open the **Docker Desktop** app from your Start menu.
6. Accept the terms. It will start the Docker Engine in the background (you'll see a small whale icon in your system tray).

Once Docker Desktop is running, we are ready to build!

---

## 🧠 How IDL Decoding Works

Solana transactions are stored as binary buffers. To decode them, we use the official `@coral-xyz/anchor` library. 

Here is exactly how it works under the hood:
1. Every instruction in an Anchor program has a unique "discriminator" (an 8-byte prefix) that identifies what action it is (e.g., `transfer` vs `deposit`).
2. We load the IDL JSON file into memory.
3. We initialize Anchor's built-in decoder: `const coder = new BorshInstructionCoder(idl)`.
4. When we fetch a raw transaction, we pass its binary data to Anchor: `coder.decode(rawBinaryData)`.
5. Anchor instantly looks at the 8-byte discriminator, matches it to the IDL, parses the remaining binary data into variables, and returns a beautiful JSON object with the instruction name (e.g., `deposit`) and all the arguments (e.g., `amount: 1000`).

---

## 📁 Project Structure

```
solana-indexer/
├── src/
│   ├── idl/                    # Loads the IDL from a file or the blockchain
│   ├── fetcher/                # Connects to Helius to get transactions
│   ├── decoder/                # Uses Anchor to decode the binary data
│   ├── db/                     # Prisma database connection
│   ├── api/                    # Express REST API
│   ├── indexer.ts              # The main loop that runs forever
│   └── main.ts                 # Starts the API and the Indexer
├── prisma/
│   └── schema.prisma           # PostgreSQL Database schema
├── docker-compose.yml          # Final submission requirement
└── .env                        # Your configuration (Helius URL, etc)
```

---

## 🗺️ Build Plan (Phase by Phase)

Follow this order — each phase builds on the previous one and teaches you a new concept.

### Phase 1: Project Setup & Database (PostgreSQL)
Get the Node environment set up. We will create a `docker-compose.yml` just to run a PostgreSQL container locally, then configure Prisma to connect to it.

### Phase 2: IDL Loader
Write a function that reads the IDL. The tool must accept an IDL either from a local JSON file OR by providing the on-chain IDL address.

### Phase 3: Transaction Fetcher 
Connect to your Helius RPC. Write the logic to fetch a list of signatures for a specific program, and then fetch the raw transaction details for each signature.

### Phase 4: Instruction Decoder (The Magic)
Implement the `@coral-xyz/anchor` `BorshInstructionCoder`. Feed it the raw transaction data from Phase 3 and log the beautifully decoded human-readable instructions to the console.

### Phase 5: Indexer Orchestration
Wire Phase 3 and 4 together, and save the decoded results into the PostgreSQL database from Phase 1. 

### Phase 6: REST API
Build an Express.js server with endpoints: `GET /transaction/:signature` and `GET /transactions?instructionName=...` to query the PostgreSQL database.

### Phase 7: Containerization (Docker)
Write the `Dockerfile` for our actual Node.js app, and update the `docker-compose.yml` so that one single command spins up BOTH the PostgreSQL database AND our indexer app simultaneously.

---

## ✅ Next Steps

The plan is updated to use **PostgreSQL + Prisma** from the very beginning. 

While you are downloading and installing Docker Desktop, you can review the implementation plan. Let me know when Docker is installed (make sure the app is opened and running). Then, please approve this plan and we will begin Phase 1!
