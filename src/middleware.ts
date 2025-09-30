import { cookies } from 'next/headers';
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import jwt from 'jsonwebtoken';
import { jwtVerify } from 'jose';
// This function can be marked `async` if using `await` inside
export async function middleware(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith('/operations')) {
    // logic to check logged in user
    const token = request.cookies.get('operation_id')
    const headers = new Headers(request.headers);
    if (token) {
      // console.log("yes logged in")

    }

    else {
      //redirect logic if not logged in
      // console.log("no")
      return NextResponse.redirect(new URL('/auth/operationsLogin', request.url))
    }

    const resp = NextResponse.next({
      request: {
        headers
      }
    });

    return resp;
  } else if (request.nextUrl.pathname.startsWith('/my-products')) {
    const user_id = request.cookies.get('user_id')
    const headers = new Headers(request.headers);
    if (user_id) {
      // console.log("yes logged in")
      headers.set('bharattapp_id', user_id['value']);
    }

    else {
      //redirect logic if not logged in
      // console.log("no")
      return NextResponse.redirect(new URL('/auth/user-login', request.url))
    }

    const resp = NextResponse.next({
      request: {
        headers
      }
    });

    return resp;
  } else if (request.nextUrl.pathname.startsWith('/superuser-portal')) {
    const token = request.cookies.get('token');
    
    if (token) {
      try {
        // Convert the secret to a Uint8Array for `jose` to use it
        const secret = new TextEncoder().encode(process.env.JWT_SECRET);
        
        // Verify the token using jose
        await jwtVerify(token.value, secret);
        
        // If verification succeeds, redirect to the dashboard
        
      } catch (error) {
        console.log("hey this happeend",error);
        
        // If verification fails, redirect to the login page
        return NextResponse.redirect(new URL('/auth/superuser-login', request.url));
      }
    } else {
      // Redirect logic if not logged in
      return NextResponse.redirect(new URL('/auth/superuser-login', request.url));
    }
  }


}