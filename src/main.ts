import "dotenv/config";
import { loadIdl } from "./idl/loader.js";
import { fetchProgramRawTxs, fetchProgramSignatures } from "./fetcher/fetcher.js";
import { Connection, PublicKey } from "@solana/web3.js";

async function main(){
    let rpcUrl=process.env.RPC_URL;
    let programIdString=process.env.PROGRAM_ID;

    if(!programIdString || !rpcUrl){
        console.error("Missing required environment variables: PROGRAM_ID and RPC_URL");
        return;
    }
    let connection=new Connection(rpcUrl,'confirmed');
    let programId=new PublicKey(programIdString);

    console.log("🚀 Starting Solana Indexer test...");

    let idl=await loadIdl(programIdString, rpcUrl);
    if(idl){
        console.log("✅ IDL loaded successfully");
        // console.log(idl);

        let ixNames=idl.instructions.map((ix)=>ix.name);
        console.log("📜 Instructions:", ixNames);

        let recentSig=await fetchProgramSignatures(connection,programId,5);
        console.log(`found recent sigs: ${recentSig}`);

        if(recentSig.length==0){
            console.log("found 0 sigs for the program");
            return;
        }
        let rawTxs=await fetchProgramRawTxs(connection,recentSig);
        console.log(`these are raw tx for the program :`);
        rawTxs.map((tx)=>{
            console.log(`block time : ${tx.blockTime} , tx message : ${tx.transaction.message}\n`);
        })
    }else{
        console.error("❌ Failed to load IDL");
    }
}

main();