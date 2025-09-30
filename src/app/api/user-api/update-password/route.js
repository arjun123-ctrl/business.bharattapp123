import db from '@/app/lib/db';
import { NextResponse } from 'next/server';

export async function POST(request) {
    const {id,currpswrd,newpswrd} = await request.json();
    try {
        // Update the URL in the database
        const [user] = await db.execute('select * from users where id = ?', [
            id,
        ]);
        // console.log(user[0])
        if(user[0].password===currpswrd){
            const res = await db.execute('update users set password = ? where id = ?',[
                newpswrd,
                id
            ])
        }else{
            return NextResponse.json({message:'Incorrect Password'})
        }
       
       
        // Return a success response
        return NextResponse.json({ message: 'Password changed successfully'});
    } catch (e) {
        // Return an error response
        return NextResponse.json({ error: 'Failed to change password', details: e.message }, { status: 500 });
    }
}
