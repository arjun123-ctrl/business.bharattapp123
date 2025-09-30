import db from "@/app/lib/db";
import { NextResponse } from "next/server";
import jwt from 'jsonwebtoken'


export async function POST(request) {
    const {username,password} = await request.json()


    if(username === process.env.SUPER_USER_EMAIL && password === process.env.SUPER_USER_PASSWORD){
        const token = jwt.sign({ userId: 1, email: username }, process.env.JWT_SECRET, {
            expiresIn: '24h', // Token expiry (adjust as needed)
          });
        return NextResponse.json({token:token,message:"Logged in"})
    }else{
        return NextResponse.json({message:"Incorrect Credentials"})
    }
}