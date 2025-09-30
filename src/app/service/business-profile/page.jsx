// import { headers } from "next/headers";
import axios from "axios";
import BusinessProfile from "./profile";
export const revalidate = 10;
export async function generateMetadata(params) {
    const uid = params['searchParams']['u']
    const pid = params['searchParams']['p']
    try {
        const response = await axios.post('http://localhost:3000/api/user-api/get-profiles',{
            uid,pid
        })
        const data = response['data']['profile'][0]
        
        return {
            title: `${data['name']} | Bharattapp`,
            description: data['bio'],
            openGraph: {
                title: `${data['name']} | Bharattapp`,
                description: data['bio'],
                siteName: 'Bharattapp',
                images: [
                    {
                        url: data['profile_pic_url'],
                        width: 800,
                        height: 600,
                    },
                    {
                        url: data['profile_pic_url'],
                        width: 1800,
                        height: 1600,
                        alt: "Bharattapp Profile"
                    },
                ],
                locale: 'en_US',
                type: 'website',
            },

        }
    }
    catch (e) {
        return null
            
        
    }
}
export default async function Home(params) {
    // const headersList = headers();
    // const user_id = headersList.get("bharattapp_id");
    const uid = params['searchParams']['u']
    const pid = params['searchParams']['p']

    const res = await axios.post('http://localhost:3000/api/user-api/get-profiles',{
        uid,pid
    })
   
    return(
        <BusinessProfile data={res['data']['profile'][0]}/>
    )
}