import {Connection, Keypair, PublicKey} from "@solana/web3.js";
import {Program, AnchorProvider, Wallet} from "@coral-xyz/anchor";
import * as fs from "fs";
import type {Idl} from "@coral-xyz/anchor";

export async function loadIdl(source:string, rpcUrl:string){
    //case 1: when idl is json file
    if(source.endsWith('.json')){
        console.log(`loading IDL from local file : ${source}`);
        try{
            let fileContent=fs.readFileSync(source,'utf-8');
            return JSON.parse(fileContent) as Idl;
        }catch(error){
            console.error(`Failed to read file at ${source} , ${error}`)
            return null;
        }
    }

    //case2: source is on-chain program address
    try{
        let programId=new PublicKey(source);
        let connection=new Connection(rpcUrl,'confirmed');

        let dummyWallet=new Wallet(Keypair.generate());
        let provider=new AnchorProvider(connection,dummyWallet, {commitment:'confirmed'});

        let idl=await Program.fetchIdl(programId, provider);
        if(!idl){
            console.log(`No IDL found for this program ${source}`);
            return null;
        }
        return idl;
    }catch(error){
        console.error(`Failed to fetch IDL for program ${source} , ${error}`)
        return null;
    }
}