import { Connection, PublicKey, type ParsedTransactionWithMeta } from "@solana/web3.js";

export async function fetchProgramSignatures(
    connection:Connection, programId:PublicKey, limit:number=5, before?:string
):Promise<string[]>{
    let sigs=await connection.getSignaturesForAddress(programId,{limit},"confirmed")
    return sigs.map(s=>s.signature);
}

export async function fetchProgramRawTxs(connection:Connection, signatures:string[]):Promise<ParsedTransactionWithMeta[]>{
    console.log(`📦 Fetching full transaction details for ${signatures.length} signatures...`);
    let parsedTxs=await connection.getParsedTransactions(signatures,{maxSupportedTransactionVersion:0, commitment:'confirmed'});

    return parsedTxs.filter(tx=>tx!=null);
}